import AdCreationForm from '@/components/ad-creation-form';

export default function CreateAdPage() {
  return (
    <div className="container mx-auto max-w-2xl py-12">
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Create a New Ad</h1>
        <p className="text-muted-foreground">Fill out the details below to post your ad on Hagaaty.</p>
      </div>
      <div className="mt-8">
        <AdCreationForm />
      </div>
    </div>
  );
}
