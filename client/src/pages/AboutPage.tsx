
import {
  ShoppingBag,
  Users,
  ShieldCheck,
  Truck,
  Heart,
  Target,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const AboutPage = () => {
  const features = [
    {
      icon: ShoppingBag,
      title: "Wide Product Selection",
      description:
        "Explore products across different categories, all in one convenient marketplace.",
    },
    {
      icon: ShieldCheck,
      title: "A Trusted Marketplace",
      description:
        "Our seller approval process helps build a reliable shopping experience.",
    },
    {
      icon: Truck,
      title: "Convenient Shopping",
      description:
        "Discover products, place orders, and manage your purchases in one place.",
    },
    {
      icon: Heart,
      title: "Customer Focused",
      description:
        "We aim to make online shopping simple, accessible, and enjoyable.",
    },
  ];

  return (
    <main className="bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gray-950 px-5 py-24 text-white md:py-32">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-orange-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-sm font-medium text-orange-300">
            <Sparkles size={16} /> Discover ShopSphere
          </span>

          <h1 className="mt-7 max-w-3xl text-4xl font-extrabold leading-tight md:text-6xl">
            Shopping made simple.
            <span className="block text-orange-500">
              Opportunities made bigger.
            </span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            ShopSphere is a multi-vendor shopping marketplace designed to
            connect customers with products and give businesses a place to
            grow online.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/products"
              className="rounded-xl bg-orange-500 px-7 py-3.5 font-semibold text-white transition hover:bg-orange-600"
            >
              Explore Products
            </Link>

            <Link
              to="/become-seller"
              className="rounded-xl border border-white/30 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Become a Seller
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="px-5 py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
          <div>
            <p className="font-semibold uppercase tracking-widest text-orange-500">
              Who We Are
            </p>

            <h2 className="mt-4 text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
              One marketplace.
              <span className="block">Endless possibilities.</span>
            </h2>

            <p className="mt-6 leading-8 text-gray-500">
              ShopSphere brings customers and independent sellers together
              through a single online marketplace. Customers can discover
              products from different stores, while sellers can manage their
              own product catalogues and grow their businesses.
            </p>

            <p className="mt-4 leading-8 text-gray-500">
              Our goal is to create a smooth shopping experience with useful
              features for customers, sellers, and administrators.
            </p>
          </div>

          <div className="relative">
            <div className="rounded-3xl bg-orange-50 p-8 md:p-12">
              <div className="grid grid-cols-2 gap-5">
                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <ShoppingBag className="text-orange-500" size={30} />
                  <h3 className="mt-5 font-bold text-gray-900">
                    Discover
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Explore products from multiple sellers.
                  </p>
                </div>

                <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
                  <Users className="text-orange-500" size={30} />
                  <h3 className="mt-5 font-bold text-gray-900">
                    Connect
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Bring customers and businesses together.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <ShieldCheck className="text-orange-500" size={30} />
                  <h3 className="mt-5 font-bold text-gray-900">
                    Trust
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Build a reliable marketplace experience.
                  </p>
                </div>

                <div className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
                  <Target className="text-orange-500" size={30} />
                  <h3 className="mt-5 font-bold text-gray-900">
                    Grow
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Give sellers tools to grow their stores.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 px-5 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="font-semibold uppercase tracking-widest text-orange-500">
              Why ShopSphere
            </p>
            <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
              Everything in one place
            </h2>
            <p className="mt-4 leading-7 text-gray-500">
              We are building a marketplace that makes buying and selling
              easier for everyone.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-white p-7 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                    <Icon size={27} />
                  </div>

                  <h3 className="mt-6 text-lg font-bold text-gray-900">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section className="px-5 py-20">
        <div className="mx-auto max-w-7xl rounded-3xl bg-orange-500 px-7 py-14 text-center text-white md:px-16">
          <h2 className="text-3xl font-extrabold md:text-4xl">
            Have a business? Start selling with us.
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-7 text-orange-50">
            Join the ShopSphere marketplace, showcase your products, and
            manage your store through your seller dashboard.
          </p>

          <Link
            to="/become-seller"
            className="mt-8 inline-flex rounded-xl bg-white px-7 py-3.5 font-bold text-orange-600 transition hover:bg-orange-50"
          >
            Become a Seller
          </Link>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
