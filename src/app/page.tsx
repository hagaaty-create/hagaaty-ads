import Link from 'next/link';
import { getAds } from '@/lib/data';
import AdCard from '@/components/ad-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter } from 'lucide-react';

export default async function Home() {
  const ads = await getAds();

  return (
    <div className="flex flex-col">
      <section className="w-full py-12 md:py-24 lg:py-32 bg-card">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                  Find Your Next Treasure on Hagaaty Ads
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl">
                  The best place to buy and sell anything. Explore thousands of listings from our community.
                </p>
              </div>
              <div className="w-full max-w-sm space-y-2">
                <form className="flex space-x-2">
                  <Input
                    type="search"
                    placeholder="Search for ads..."
                    className="max-w-lg flex-1 bg-background"
                    aria-label="Search"
                  />
                  <Button type="submit" aria-label="Submit search">
                    <Search className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" aria-label="Filter results">
                    <Filter className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </div>
             <div className="hidden lg:block overflow-hidden rounded-xl">
               <img
                  src="https://picsum.photos/seed/homepage/600/400"
                  alt="Hero"
                  data-ai-hint="marketplace items"
                  width="600"
                  height="400"
                  className="object-cover w-full h-full"
                />
            </div>
          </div>
        </div>
      </section>
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl font-headline">Featured Listings</h2>
            <Link href="#">
              <Button variant="link">View All</Button>
            </Link>
          </div>
          {ads.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {ads.map((ad) => (
                <AdCard key={ad.id} ad={ad} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-lg">
                <h3 className="text-2xl font-bold tracking-tighter">No Ads Yet</h3>
                <p className="text-muted-foreground">Be the first to post an ad on Hagaaty!</p>
                <Button asChild className="mt-4">
                  <Link href="/create">Post an Ad</Link>
                </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
