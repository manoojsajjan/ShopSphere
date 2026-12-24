
import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";

const NewsletterSection = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    alert("Newsletter integration coming soon!");
    setEmail("");
  };

  return (
    <section className="max-w-7xl mx-auto px-5 pb-16">

      <div className="bg-orange-500 rounded-3xl p-8 md:p-14 flex flex-col md:flex-row justify-between items-center gap-8">

        <div className="text-white max-w-lg">
          <h2 className="text-3xl md:text-4xl font-extrabold">
            Stay in the loop.
          </h2>

          <p className="mt-3 text-orange-100">
            Subscribe to receive updates about new collections
            and exclusive offers.
          </p>
        </div>

        <form
          onSubmit={handleSubscribe}
          className="w-full md:max-w-md flex bg-white p-2 rounded-xl"
        >
          <Mail className="text-gray-400 ml-3 my-auto shrink-0" size={20} />

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="min-w-0 flex-1 px-3 py-3 outline-none text-sm"
          />

          <button
            type="submit"
            className="bg-gray-900 text-white px-4 py-3 rounded-lg hover:bg-gray-800"
            aria-label="Subscribe"
          >
            <ArrowRight size={19} />
          </button>
        </form>

      </div>

    </section>
  );
};

export default NewsletterSection;
