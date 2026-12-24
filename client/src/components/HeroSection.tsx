
import { ArrowRight, Sparkles } from "lucide-react";

const HeroSection = () => {
  return (
    <section className="max-w-7xl mx-auto px-5 pt-8">

      <div className="relative overflow-hidden rounded-[28px] bg-[#151515] min-h-110 flex items-center">

        {/* Background decoration */}
        <div className="absolute w-80 h-80 bg-orange-500/20 blur-[100px] rounded-full right-20 top-10" />

        {/* Content */}
        <div className="relative z-10 p-8 md:p-16 max-w-2xl">

          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-orange-400 text-sm">
            <Sparkles size={16} />
            Discover the latest trends
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-white leading-tight mt-6">
            Shopping Made
            <span className="block text-orange-500">
              Extraordinary.
            </span>
          </h1>

          <p className="text-gray-400 mt-5 leading-relaxed max-w-md">
            Discover premium products, explore new collections
            and enjoy an amazing shopping experience with
            ShopSphere.
          </p>

          <button
            onClick={() =>
              document.getElementById("featured-products")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="mt-8 flex items-center gap-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-7 py-4 rounded-xl transition-all hover:gap-5"
          >
            Explore Products
            <ArrowRight size={19} />
          </button>

          <div className="flex gap-8 mt-10 text-white">
            <div>
              <h3 className="text-2xl font-bold">500+</h3>
              <p className="text-gray-400 text-xs mt-1">Products</p>
            </div>

            <div>
              <h3 className="text-2xl font-bold">10k+</h3>
              <p className="text-gray-400 text-xs mt-1">Customers</p>
            </div>
          </div>

        </div>

        {/* Hero image */}
        <div className="hidden md:block absolute right-0 top-0 h-full w-[48%]">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="ShopSphere shopping collection"
            className="w-full h-full object-cover opacity-70"
          />

          <div className="absolute inset-0 bg-linear-to-r from-[#151515] via-transparent to-transparent" />
        </div>

      </div>

    </section>
  );
};

export default HeroSection;
