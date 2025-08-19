import { useEffect, useState } from "react";

interface Post {
  type: "send" | "carry";
  from: string;
  to: string;
  date: string;
  username: string;
  name: string;
}

function App() {
  const [tab, setTab] = useState<"findCarrier" | "beCarrier">("findCarrier");
  const [posts, setPosts] = useState<Post[]>([]);
  const [form, setForm] = useState<Post>({
    type: "carry",
    from: "",
    to: "",
    date: "",
    username: "",
    name: "",
  });

  // Telegram foydalanuvchi ma’lumotlari olish
  useEffect(() => {
    // @ts-ignore
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      const user = tg.initDataUnsafe?.user;
      if (user) {
        setForm((prev) => ({
          ...prev,
          username: user.username || "",
          name: user.first_name || "",
        }));
      }
    }

    fetch("/api/posts")
      .then((res) => res.json())
      .then(setPosts);
  }, []);

  const handleSubmit = async () => {
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setPosts([...posts, form]);
  };

  const carriers = posts.filter((p) => p.type === "carry");
  const senders = posts.filter((p) => p.type === "send");

  return (
    <div className="p-4 font-sans">
      <h1 className="text-xl font-bold mb-4">🇱🇻 ↔ 🇺🇿 Posilka almashinuvi</h1>

      {/* Tab Navigation */}
      <div className="flex mb-4">
        <button
          onClick={() => setTab("findCarrier")}
          className={`flex-1 p-2 ${tab === "findCarrier" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          📦 Yuk yuborish
        </button>
        <button
          onClick={() => setTab("beCarrier")}
          className={`flex-1 p-2 ${tab === "beCarrier" ? "bg-blue-500 text-white" : "bg-gray-200"}`}
        >
          ✈️ Yuk olib ketish
        </button>
      </div>

      {/* Tab Content */}
      {tab === "findCarrier" && (
        <div>
          <h2 className="font-semibold mb-2">✈️ Yuk olib ketuvchilar:</h2>
          {carriers.length === 0 ? (
            <p>Hozircha e’lon yo‘q</p>
          ) : (
            carriers.map((p, i) => (
              <div key={i} className="border rounded p-2 mb-2">
                <b>{p.name}</b> (@{p.username}) <br />
                {p.from} → {p.to} | {p.date}
              </div>
            ))
          )}
        </div>
      )}

      {tab === "beCarrier" && (
        <div>
          <h2 className="font-semibold mb-2">✍️ O‘zingizni e’lon qiling:</h2>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as Post["type"] })}
            className="border p-1 rounded w-full mb-2"
          >
            <option value="carry">✈️ O‘zim yuk olib ketaman</option>
            <option value="send">📦 Yuk yubormoqchiman</option>
          </select>

          <input
            placeholder="Qayerdan"
            value={form.from}
            onChange={(e) => setForm({ ...form, from: e.target.value })}
            className="border p-1 rounded w-full mb-2"
          />
          <input
            placeholder="Qayerga"
            value={form.to}
            onChange={(e) => setForm({ ...form, to: e.target.value })}
            className="border p-1 rounded w-full mb-2"
          />
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="border p-1 rounded w-full mb-2"
          />

          <button
            onClick={handleSubmit}
            className="bg-green-500 text-white px-3 py-1 rounded"
          >
            E’lonni joylash
          </button>

          <h2 className="font-semibold mt-4 mb-2">📦 Yuk yuboruvchilar:</h2>
          {senders.length === 0 ? (
            <p>Hozircha e’lon yo‘q</p>
          ) : (
            senders.map((p, i) => (
              <div key={i} className="border rounded p-2 mb-2">
                <b>{p.name}</b> (@{p.username}) <br />
                {p.from} → {p.to} | {p.date}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;
