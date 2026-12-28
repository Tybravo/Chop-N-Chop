"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { 
  Sparkles, Lock, UserPlus,
  Home, Compass, Package, ShoppingBag, UserRound 
} from "lucide-react";

import { customerApiClient } from "@/lib/api/customerApiClient";

// Store & Components
import { useOrderContext } from "@/store/useOrderContext";
import { useCartStore } from "@/store/useCartStore";
import { useNotifications } from "@/context/NotificationContext";
import { useMenu } from "@/hooks/useMenu";
import { nextOpening } from "@/lib/delivery-windows";
import { ALL, categoriesOf, categoryOptions, filterMeals, NO_FILTER } from "@/lib/menu-filter";

import CustomerHeader from "@/components/customer/home/CustomerHeader";
import ActiveOrderTracker from "@/components/customer/home/ActiveOrderTracker";
import HomeSearchPrompt from "@/components/customer/home/HomeSearchPrompt";
import DeliveryDropBanner from "@/components/customer/DeliveryDropBanner";
import CategoryPills from "@/components/customer/CategoryPills";
import { WindowBar } from "@/components/customer/delivery/WindowBar";
import { ComingUpSection } from "@/components/customer/meals/ComingUpSection";
import { EmptyMenu } from "@/components/customer/meals/EmptyMenu";
import { MealGrid } from "@/components/customer/meals/MealGrid";
import { LoadState } from "@/components/rider/common/LoadState";

export default function CustomerHome() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const location = useOrderContext((state) => state.location);
  const { meals, windows, selected, error, isLoading, reload } = useMenu();
  const { unreadCount } = useNotifications();
  
  // --- Cart State (Syncing with Mobile Floating Nav) ---
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const [cartCount, setCartCount] = useState(0);

  // --- Guest vs Authenticated State ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [category, setCategory] = useState(ALL);

  const walletBalance = 0;

  useEffect(() => {
    const unsubscribe = useCartStore.subscribe((state) => {
      setCartCount(state.getTotalItems());
    });

    // The saved cart and session are only known in the browser
    const timer = setTimeout(() => {
      setMounted(true);
      setCartCount(getTotalItems());

      const token = localStorage.getItem("chopnchop_token");

      if (token) {
        setIsAuthenticated(true);

        const cachedAvatar = localStorage.getItem("chopnchop_avatar");
        if (cachedAvatar) {
          setAvatarUrl(cachedAvatar);
        } else if (token) {
          try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const payload = JSON.parse(decodeURIComponent(window.atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));
            const jwtPic = payload?.profilePictureUrl || payload?.picture || payload?.imageUrl;
            if (jwtPic) setAvatarUrl(jwtPic);
          } catch {
            // silent fail
          }
        }

        customerApiClient.get("/api/v1/user/profile")
          .then(res => {
            const pic = res.data?.profilePictureUrl || res.data?.profileImageUrl || res.data?.pictureUrl || res.data?.imageUrl || res.data?.picture || res.data?.avatar;
            if (pic) {
              const cached = localStorage.getItem("chopnchop_avatar");
              if (cached && cached.startsWith(pic) && cached.includes("t=")) {
                setAvatarUrl(cached);
              } else {
                setAvatarUrl(pic);
                localStorage.setItem("chopnchop_avatar", pic);
              }
            }
          })
          .catch(err => console.error("Failed background profile sync", err));
      }
    }, 0);

    return () => { clearTimeout(timer); unsubscribe(); };
  }, [getTotalItems]);

  // The chosen category may not be on sale in another delivery window
  const categories = categoryOptions(meals);
  const shownCategory = categories.some(({ id }) => id === category) ? category : ALL;

  if (!mounted) return <div className="min-h-screen bg-gray-50/50 dark:bg-zinc-950" />;

  return (
    <div className="w-full min-h-screen bg-gray-50/30 dark:bg-zinc-950 flex flex-col">
      {/* --- DESKTOP FIXED NAVBAR --- */}
      <header className="hidden md:flex sticky top-0 z-50 w-full bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-gray-100 dark:border-zinc-800 transition-all shadow-sm">
        <div className="flex items-center justify-between w-full max-w-7xl mx-auto px-8 py-4">
          
          {/* Left: Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="flex items-center gap-2.5 group">
              <Image
                src="/logo_icon.png"                 
                alt="Chop n Chop Icon"
                width={40}
                height={40}
                className="w-8 h-8 object-contain transition-transform group-hover:scale-105"
                priority
              />
              <Image
                src="/Chopnchop.png"                 
                alt="Chop n Chop Text"
                width={120}
                height={28}
                className="w-auto h-6 object-contain mt-1 hidden lg:block"
                priority
              />
            </Link>
          </div>

          {/* Center: Main Navigation reflecting Mobile App */}
          <nav className="flex items-center gap-8 text-[15px] font-bold text-gray-500 dark:text-gray-400">
            <Link href="/customer/home" className={`flex items-center gap-2 transition-colors ${pathname === '/customer/home' ? 'text-[#FC6B31]' : 'hover:text-gray-900 dark:hover:text-white'}`}>
              <Home size={18} strokeWidth={2.5} /> Home
            </Link>
            <Link href="/customer/explore" className={`flex items-center gap-2 transition-colors ${pathname?.startsWith('/customer/explore') ? 'text-[#FC6B31]' : 'hover:text-gray-900 dark:hover:text-white'}`}>
              <Compass size={18} strokeWidth={2.5} /> Explore
            </Link>
            <Link href="/customer/drops" className={`flex items-center gap-2 transition-colors ${pathname?.startsWith('/customer/drops') ? 'text-[#FC6B31]' : 'hover:text-gray-900 dark:hover:text-white'}`}>
              <Package size={18} strokeWidth={2.5} /> Drops
            </Link>
          </nav>

          {/* Right: User Actions */}
          <div className="flex items-center gap-6 shrink-0">
            
            <Link href="/customer/cart" className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-[#FC6B31] hover:bg-orange-50 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <ShoppingBag size={24} strokeWidth={2.2} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] px-1 items-center justify-center rounded-full bg-[#FC6B31] border-2 border-white dark:border-zinc-950 text-[10px] font-bold text-white shadow-sm">
                  {cartCount}
                </span>
              )}
            </Link>

            <div className="w-[1px] h-6 bg-gray-200 dark:bg-zinc-700 hidden sm:block"></div>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <div className="hidden lg:block text-right">
                  <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Chop Wallet</p>
                  <p className="text-sm font-black text-gray-900 dark:text-white">₦{walletBalance.toLocaleString()}</p>
                </div>
                <Link href="/customer/profile" className="w-10 h-10 rounded-full overflow-hidden border-2 border-orange-100 hover:border-[#FC6B31] transition-colors bg-gray-50 flex items-center justify-center">
                  {avatarUrl ? (
                    <Image src={avatarUrl} alt="Profile" className="w-full h-full object-cover" width={40} height={40} />
                  ) : (
                    <UserRound size={20} className="text-gray-400" />
                  )}
                </Link>
              </div>
            ) : (
              <Link href="/customer/login" className="bg-[#FC6B31] hover:bg-orange-600 transition-colors text-white px-7 py-2.5 rounded-full flex items-center gap-2 shadow-md shadow-orange-500/20 font-extrabold tracking-wide active:scale-95">
                Log In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* --- MOBILE HEADER & MAIN CONTENT AREA --- */}
      <main className="relative flex-grow w-full max-w-7xl mx-auto px-4 pb-32 pt-4 md:px-8 md:pt-8 md:pb-12 space-y-6 md:space-y-8 overflow-x-hidden animate-in fade-in duration-300">
        
        {/* Mobile-only Customer Header */}
        <div className="md:hidden">
          <CustomerHeader 
            walletBalance={walletBalance} 
            notificationCount={unreadCount} 
            isAuthenticated={isAuthenticated}
            avatarUrl={avatarUrl}
          />
        </div>

        <div className="md:hidden">
          <DeliveryDropBanner window={selected} next={nextOpening(windows)} isLoading={isLoading} />
        </div>

        {isAuthenticated ? (
          <div className="md:hidden">
            <ActiveOrderTracker />
          </div>
        ) : (
          <div className="md:hidden rounded-[24px] border border-orange-100 bg-orange-50/60 p-5 text-center dark:border-zinc-800 dark:bg-zinc-900 shadow-sm space-y-3 relative overflow-hidden">
            <div 
              className="absolute inset-0 opacity-[0.08] dark:opacity-[0.10] pointer-events-none bg-cover bg-center transition-opacity"
              style={{ backgroundImage: `url('/map.png')` }}
            />
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#FC6B31_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03]" />

            <div className="relative z-10 space-y-3">
              <div className="mx-auto w-10 h-10 rounded-full bg-[#FC6B31]/10 flex items-center justify-center text-[#FC6B31]">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">Track Live Drops & Earn Rewards</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Get started to unlock live multi-vendor hub tracking and your Chop Wallet.
                </p>
              </div>
              <div className="pt-1">
                <Link href="/customer/login" className="w-full py-3 bg-[#FC6B31] text-white text-[13px] font-extrabold rounded-xl shadow-md hover:bg-orange-600 transition-colors flex items-center justify-center gap-1.5 active:scale-[0.98]">
                  <UserPlus className="w-4 h-4" /> Log In or Sign Up
                </Link>
              </div>
            </div>
          </div>
        )}

        <section className="hidden md:block relative overflow-hidden rounded-[2.5rem] bg-[#FC6B31] px-12 py-12 lg:px-20">
          <div className="absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="max-w-xl text-white">
              <p className="mb-4 text-sm font-extrabold uppercase tracking-[0.2em] text-white/80">Scheduled drops, zero wait</p>
              <h1 className="text-5xl leading-[0.95] font-black tracking-[-0.05em] lg:text-6xl">
                Food that feels<br />just right...
              </h1>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-white/90">
                Discover meals from trusted local kitchens and choose a delivery window that fits your day.
              </p>
              <Link href="/customer/explore" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-extrabold text-[#FC6B31] shadow-lg transition-transform hover:scale-105 active:scale-95">
                Explore meals <Sparkles className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="relative h-[330px] lg:h-[390px]">
              <div className="absolute inset-8 rounded-full bg-white/15 blur-2xl" />
              <Image src="/hero-food-illustration.png" alt="Fresh ChopnChop meal" fill className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.28)]" />
            </div>
          </div>
        </section>

        <div className="hidden md:block">
          <WindowBar />
        </div>

        <HomeSearchPrompt suggestions={categoriesOf(meals).slice(0, 3)} />

        {categories.length > 1 && (
          <section className="w-full space-y-4 md:mt-12" aria-labelledby="categories-title">
            <div className="flex items-center justify-between px-1 md:px-0">
              <h2 id="categories-title" className="text-[18px] font-extrabold text-gray-900 dark:text-white tracking-tight">Categories</h2>
              <Link href="/customer/explore" className="text-[13px] font-bold text-gray-500 hover:text-[#FC6B31] transition-colors">See all</Link>
            </div>
            <CategoryPills options={categories} activeId={shownCategory} onChange={setCategory} className="px-1 md:px-0" />
          </section>
        )}

        <section className="w-full space-y-4 md:mt-16" aria-labelledby="menu-title">
          <div className="flex items-end justify-between px-1 md:px-0">
            <h2 id="menu-title" className="min-w-0 text-[17px] font-bold text-gray-900 dark:text-white tracking-tight md:text-2xl">
              Available in {location ? location.split(' - ')[0] : 'your zone'}
            </h2>
            <Link href="/customer/explore" className="text-[13px] font-medium text-[#FC6B31] hover:text-orange-600 transition-colors shrink-0 pl-4">See All</Link>
          </div>
          {isLoading || error
            ? <LoadState error={error} onRetry={reload} />
            : meals.length === 0
              ? <EmptyMenu title="No meals on sale right now" text={nextOpening(windows) || "Please check back when the next drop opens."} />
              : <MealGrid meals={filterMeals(meals, { ...NO_FILTER, category: shownCategory })} />}
        </section>

        <ComingUpSection windows={windows} selected={selected} />
      </main>
    </div>
  );
}