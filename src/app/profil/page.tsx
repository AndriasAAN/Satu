import Image from "next/image";
import { profileData } from "@/lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, MapPin, Flag, Eye, Target } from "lucide-react";

export const metadata = {
  title: "Profil Desa - Website Desa Batumarta 1",
  description: "Informasi lengkap mengenai sejarah, demografi, dan potensi Desa Batumarta 1.",
};

export default function ProfilPage() {
  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-headline font-bold">Profil Desa Batumarta 1</h1>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
            Mengenal lebih dekat Desa Batumarta 1, dari sejarah hingga potensi masa depan.
          </p>
        </div>

        {/* History Section */}
        <section className="grid md:grid-cols-2 gap-8 md:gap-12 items-center mb-20 md:mb-28">
          <div className="order-2 md:order-1">
            <h2 className="text-3xl font-headline font-semibold text-primary mb-4">{profileData.history.title}</h2>
            <p className="text-muted-foreground leading-relaxed">
              {profileData.history.content}
            </p>
          </div>
          <div className="order-1 md:order-2">
            <Image
              src={profileData.history.image.imageUrl}
              alt={profileData.history.image.description}
              width={800}
              height={600}
              className="rounded-lg shadow-lg object-cover aspect-[4/3]"
              data-ai-hint={profileData.history.image.imageHint}
            />
          </div>
        </section>

        {/* Vision & Mission Section */}
        <section className="bg-secondary py-20 rounded-lg mb-20 md:mb-28">
          <div className="container mx-auto px-4 md:px-6">
            <div className="grid md:grid-cols-5 gap-8 items-center">
              <div className="md:col-span-2 text-center md:text-left">
                <h2 className="text-3xl font-headline font-semibold text-primary mb-2">{profileData.visionMission.vision.title}</h2>
                <p className="text-xl font-light text-muted-foreground italic">
                  &quot;{profileData.visionMission.vision.content}&quot;
                </p>
              </div>
              <div className="md:col-span-3">
                <h3 className="text-2xl font-headline font-semibold text-primary mb-4">{profileData.visionMission.mission.title}</h3>
                <ul className="space-y-3">
                  {profileData.visionMission.mission.items.map((item, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-primary mr-3 mt-1 shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>


        <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-start mb-20 md:mb-28">
           {/* Geography Section */}
           <section>
              <h2 className="text-3xl font-headline font-semibold text-primary mb-4">{profileData.geography.title}</h2>
              <Card>
                <CardContent className="p-6">
                    <p className="text-muted-foreground mb-4">
                        Desa Batumarta I memiliki luas wilayah <strong className="font-semibold text-foreground">{profileData.geography.area}</strong>, dengan batas-batas sebagai berikut:
                    </p>
                    <ul className="space-y-2 text-sm">
                        {profileData.geography.boundaries.map((boundary) => (
                        <li key={boundary.direction} className="flex items-center">
                            <MapPin className="h-4 w-4 mr-3 text-primary" />
                            <span className="font-semibold w-16">{boundary.direction}</span>
                            <span>: {boundary.location}</span>
                        </li>
                        ))}
                    </ul>
                </CardContent>
              </Card>
            </section>
            
            {/* Demography Section */}
            <section>
              <h2 className="text-3xl font-headline font-semibold text-primary mb-4">{profileData.demography.title}</h2>
              <div className="relative">
                <Image
                  src={profileData.demography.image.imageUrl}
                  alt={profileData.demography.image.description}
                  width={800}
                  height={600}
                  className="rounded-lg shadow-lg object-cover aspect-video mb-4"
                  data-ai-hint={profileData.demography.image.imageHint}
                />
                <p className="text-muted-foreground leading-relaxed">
                  {profileData.demography.content}
                </p>
              </div>
            </section>
        </div>
        

        {/* Potential Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-headline font-semibold">{profileData.potential.title}</h2>
            <p className="text-muted-foreground mt-2">Berbagai potensi yang menjadi motor penggerak kemajuan desa.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {profileData.potential.items.map((item) => (
              <Card key={item.name} className="text-center">
                <CardHeader>
                  <CardTitle className="font-headline">{item.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
