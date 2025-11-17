import Image from 'next/image';
import Link from 'next/link';
import type { Ad } from '@/lib/data';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { UserCircle } from 'lucide-react';

interface AdCardProps {
  ad: Ad;
}

export default function AdCard({ ad }: AdCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <Link href="#" aria-label={`View details for ${ad.title}`}>
        <div className="aspect-video overflow-hidden">
          <Image
            src={ad.image.url}
            alt={ad.title}
            data-ai-hint={ad.image.hint}
            width={600}
            height={400}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
          />
        </div>
      </Link>
      <CardHeader>
        <CardTitle className="font-headline text-lg leading-tight">
          <Link href="#" className="hover:text-accent">
            {ad.title}
          </Link>
        </CardTitle>
        <p className="text-xl font-bold text-primary">{ad.price.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</p>
      </CardHeader>
      <CardContent className="flex-grow">
        <Badge variant="secondary">{ad.category}</Badge>
      </CardContent>
      <CardFooter>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Avatar className="h-6 w-6">
            <AvatarImage src={ad.user.avatarUrl} alt={ad.user.name} />
            <AvatarFallback>
                <UserCircle className="h-4 w-4"/>
            </AvatarFallback>
          </Avatar>
          <span>{ad.user.name}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
