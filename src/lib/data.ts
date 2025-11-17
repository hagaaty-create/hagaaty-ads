import placeholderData from './placeholder-images.json';

export type Ad = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  user: User;
  image: {
    url: string;
    hint: string;
  };
};

export type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

const users: User[] = [
  { id: '1', name: 'Ahmed Hassan', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026704d' },
  { id: '2', name: 'Fatima Ali', avatarUrl: 'https://i.pravatar.cc/150?u=a042581f4e29026705d' },
];

const mockAds: Ad[] = [
  {
    id: '1',
    title: 'Modern Living Room Sofa',
    description: 'Slightly used modern sofa, great condition. Perfect for apartments. From a smoke-free home.',
    price: 1200,
    category: 'Furniture',
    user: users[0],
    image: {
      url: placeholderData.placeholderImages[0].imageUrl,
      hint: placeholderData.placeholderImages[0].imageHint,
    },
  },
  {
    id: '2',
    title: 'Vintage Road Bicycle',
    description: 'Beautiful vintage bicycle from the 80s. Fully restored and rides smoothly. A real classic.',
    price: 750,
    category: 'Vehicles',
    user: users[1],
    image: {
      url: placeholderData.placeholderImages[1].imageUrl,
      hint: placeholderData.placeholderImages[1].imageHint,
    },
  },
  {
    id: '3',
    title: 'Rare Book Collection',
    description: 'Collection of 10 first-edition classic novels. Hardcover, in excellent condition. A must-have for collectors.',
    price: 2500,
    category: 'Collectibles',
    user: users[0],
    image: {
      url: placeholderData.placeholderImages[2].imageUrl,
      hint: placeholderData.placeholderImages[2].imageHint,
    },
  },
  {
    id: '4',
    title: 'Gaming Laptop RTX 3080',
    description: 'High-performance gaming laptop with a powerful graphics card. Can run all modern games on high settings.',
    price: 4500,
    category: 'Electronics',
    user: users[1],
    image: {
      url: placeholderData.placeholderImages[3].imageUrl,
      hint: placeholderData.placeholderImages[3].imageHint,
    },
  },
  {
    id: '5',
    title: 'Stylish Leather Jacket',
    description: 'Genuine leather jacket, size medium. Worn only a few times. Classic biker style.',
    price: 400,
    category: 'Fashion',
    user: users[0],
    image: {
      url: placeholderData.placeholderImages[4].imageUrl,
      hint: placeholderData.placeholderImages[4].imageHint,
    },
  },
  {
    id: '6',
    title: 'Acoustic Guitar - Yamaha',
    description: 'Yamaha acoustic guitar with a warm tone. Comes with a case and extra strings. Great for beginners.',
    price: 600,
    category: 'Musical Instruments',
    user: users[1],
    image: {
      url: placeholderData.placeholderImages[5].imageUrl,
      hint: placeholderData.placeholderImages[5].imageHint,
    },
  },
  {
    id: '7',
    title: 'Professional DSLR Camera',
    description: 'Canon DSLR camera with two lenses. Low shutter count. Perfect for photography enthusiasts.',
    price: 3000,
    category: 'Electronics',
    user: users[0],
    image: {
      url: placeholderData.placeholderImages[6].imageUrl,
      hint: placeholderData.placeholderImages[6].imageHint,
    },
  },
  {
    id: '8',
    title: 'Full Kitchen Appliance Set',
    description: 'Set includes a refrigerator, oven, and microwave. All in working order. Great for a new home.',
    price: 3500,
    category: 'Home Appliances',
    user: users[1],
    image: {
      url: placeholderData.placeholderImages[7].imageUrl,
      hint: placeholderData.placeholderImages[7].imageHint,
    },
  },
];

export async function getAds(): Promise<Ad[]> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 500));
  return mockAds;
}

export async function getAd(id: string): Promise<Ad | undefined> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 500));
  return mockAds.find((ad) => ad.id === id);
}

// Mock function to get current user.
// In a real app, this would come from an auth provider like NextAuth.js
export async function getCurrentUser(): Promise<User | null> {
    return users[0];
}
