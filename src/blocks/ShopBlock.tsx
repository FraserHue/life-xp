import { Coins, Gift, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import EmptyState from "../components/EmptyState";
import { playSound } from "../fx/sounds";
import { newId, type Reward } from "../game/data";
import { describeDay, toDayKey } from "../game/dates";
import { XP_PER_COIN } from "../game/rules";
import { useStats } from "../hooks/useStats";
import { useToday } from "../hooks/useToday";
import { act, updateData, useData } from "../store/dataStore";
import { showToast } from "../store/uiStore";
import { defineBlock } from "./defineBlock";

const ideas = [
  { name: "Fancy coffee", cost: 25 },
  { name: "Movie night", cost: 60 },
  { name: "Guilt-free lie-in", cost: 40 },
];

function saveReward(reward: Reward) {
  updateData((data) => ({
    ...data,
    rewards: data.rewards.some((r) => r.id === reward.id)
      ? data.rewards.map((r) => (r.id === reward.id ? reward : r))
      : [...data.rewards, reward],
  }));
}

function deleteReward(reward: Reward) {
  updateData((data) => ({ ...data, rewards: data.rewards.filter((r) => r.id !== reward.id) }));
  showToast(`${reward.name} deleted`, "", () => saveReward(reward));
}

function buyReward({ name, cost }: Reward) {
  const purchase = { id: newId(), name, cost, at: Date.now() };
  act(
    `Enjoy your ${name}!`,
    (data) => ({ ...data, purchases: [...data.purchases, purchase] }),
    (data) => ({ ...data, purchases: data.purchases.filter((p) => p.id !== purchase.id) }),
  );
  playSound("coin");
}

function ShopBlock() {
  const { rewards, purchases } = useData();
  const { coins } = useStats();
  const today = useToday();
  const [draft, setDraft] = useState<Reward | null>(null);
  const recent = purchases.slice(-3).reverse();

  return (
    <>
      <p className="coins">
        <Coins aria-hidden />
        <strong className="big">{coins.toLocaleString()}</strong> coins
        <span className="muted">1 for every {XP_PER_COIN} XP</span>
      </p>

      {rewards.length === 0 && !draft && (
        <EmptyState icon="savings" title="What are you saving for?">
          <p>Set your own treats, then earn them. Start with an idea:</p>
          <div className="row">
            {ideas.map((idea) => (
              <button key={idea.name} className="chip" onClick={() => saveReward({ id: newId(), ...idea })}>
                <Plus aria-hidden /> {idea.name}
              </button>
            ))}
          </div>
        </EmptyState>
      )}

      {rewards.length > 0 && (
        <ul className="rows">
          {rewards.map((reward) => (
            <li key={reward.id}>
              <span className="grow">{reward.name}</span>
              <button className="icon-button" aria-label={`Edit ${reward.name}`} onClick={() => setDraft(reward)}>
                <Pencil aria-hidden />
              </button>
              <button className="icon-button" aria-label={`Delete ${reward.name}`} onClick={() => deleteReward(reward)}>
                <Trash2 aria-hidden />
              </button>
              {coins >= reward.cost ? (
                <button className="button button-accent" onClick={() => buyReward(reward)}>
                  Buy, {reward.cost}
                </button>
              ) : (
                <span className="muted">{reward.cost - coins} to go</span>
              )}
            </li>
          ))}
        </ul>
      )}

      {draft ? (
        <RewardForm
          key={draft.id}
          draft={draft}
          onCancel={() => setDraft(null)}
          onSave={(reward) => {
            saveReward(reward);
            setDraft(null);
          }}
        />
      ) : (
        <button className="button" onClick={() => setDraft({ id: newId(), name: "", cost: 30 })}>
          <Plus aria-hidden /> Add a treat
        </button>
      )}

      {recent.length > 0 && (
        <p className="muted">
          Lately: {recent.map((p) => `${p.name} (${describeDay(toDayKey(p.at), today).toLowerCase()})`).join(", ")}
        </p>
      )}
    </>
  );
}

type FormProps = { draft: Reward; onSave: (reward: Reward) => void; onCancel: () => void };

function RewardForm({ draft, onSave, onCancel }: FormProps) {
  const [name, setName] = useState(draft.name);
  const [cost, setCost] = useState(String(draft.cost));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSave({ id: draft.id, name: name.trim(), cost: Number(cost) });
  }

  return (
    <form className="stack notice" onSubmit={handleSubmit}>
      <label className="field">
        Treat
        <input required autoFocus pattern=".*\S.*" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="field">
        Price in coins
        <input required type="number" min={1} max={10000} value={cost} onChange={(e) => setCost(e.target.value)} />
      </label>
      <div className="row">
        <button className="button button-accent">Save treat</button>
        <button type="button" className="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default defineBlock({
  name: "Reward shop",
  description: "Spend coins on treats you choose",
  icon: Gift,
  defaultSize: "medium",
  Component: ShopBlock,
});
