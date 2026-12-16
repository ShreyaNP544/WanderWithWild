import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { InstagramLink } from '@/components/instagram-link';

export const metadata: Metadata = {
  title: 'About us',
  description: 'Who we are, and Sagar Thakare, the man behind Wander With Wild.',
};

export default function AboutPage() {
  return (
    <>
      <header className="grid items-center gap-8 pt-6 md:grid-cols-[1.1fr_1fr] md:gap-12">
        <div>
          <h1 className="text-4xl font-bold sm:text-6xl">About us</h1>
          <p className="mt-5 max-w-xl text-xl font-semibold text-primary">Unleash the explorer within!</p>
          <p className="muted mt-4 max-w-xl text-lg leading-relaxed">
            Wander With Wild is a community for people who would rather spend the weekend outside. We run treks, camps and
            waterfall trips, with many of them starting from Mumbai and Pune. Come with friends, or come alone and meet
            some on the way.
          </p>
          <Link href="/explore" className="btn btn-primary mt-7">
            See upcoming trips
          </Link>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-3xl">
          <Image
            src="/images/team-wave.jpg"
            alt="A big Wander With Wild group in orange life jackets, waving from a rock in the forest"
            fill
            priority
            sizes="(min-width: 768px) 36rem, 100vw"
            className="object-cover object-[50%_30%]"
          />
        </div>
      </header>

      <section id="founder" aria-labelledby="founder-title" className="scroll-mt-6 pt-16 text-white">
        <div className="relative isolate flex min-h-[36rem] md:min-h-[46rem] md:items-center">
          <MeltedPhoto
            src="/images/founder-ridge.jpg"
            alt="Sagar Thakare looking back along a green Sahyadri ridge"
            className="-inset-x-5 inset-y-0 md:right-[-7%] md:left-[4%]"
            focus="object-[40%_100%] md:object-[50%_86%]"
            shade="md:bg-linear-to-r"
          />
          <div className="pt-12 [text-shadow:0_2px_18px_rgb(0_0_0/0.7)] md:w-[46%] md:pt-0">
            <h2 id="founder-title" className="text-4xl leading-[1.05] font-bold text-balance sm:text-6xl">
              The Man behind Wander With Wild
            </h2>
            <p className="mt-5 text-2xl font-bold sm:text-3xl">Sagar Thakare</p>
            <p className="mt-1 text-lg font-semibold">Founder, Wander With Wild</p>
          </div>
        </div>

        <div className="relative isolate flex md:-mt-28 md:min-h-[50rem] md:items-center">
          <MeltedPhoto
            src="/images/founder-snow.jpg"
            alt="Sagar Thakare on a snowy summit, holding up a hand-drawn sign"
            className="-inset-x-5 top-0 h-[34rem] md:right-[2%] md:left-[-9%] md:h-full"
            focus="object-[35%_30%] md:object-[50%_34%]"
            shade="md:bg-linear-to-l"
          />
          <div className="pt-[28rem] [text-shadow:0_1px_14px_rgb(0_0_0/0.8)] md:ml-auto md:w-[46%] md:pt-16">
            <h3 className="text-3xl leading-tight font-bold text-balance sm:text-5xl">A boy chasing his dreams!!</h3>
            <p className="mt-5 text-lg leading-relaxed text-white/90">
              Sagar founded Wander With Wild, the community behind the exquisite treks, camps and waterfall days you see on
              this site. He is a boy with starry dreams, now trying to help you and everyone out there have
              larger-than-life experiences in the wild. Follow him on Instagram to see where he is headed next.
            </p>
            <p className="mt-5 text-lg font-semibold text-[#ffc46b]">Unleash the explorer within...</p>
            <InstagramLink
              href="https://www.instagram.com/sagarxwander"
              label="@sagarxwander"
              className="btn btn-primary mt-6 [text-shadow:none]"
            />
          </div>
        </div>
      </section>
    </>
  );
}

type MeltedPhotoProps = {
  src: string;
  alt: string;
  /** Where the photo sits behind the text. */
  className: string;
  /** object-position classes that keep the face clear of the text. */
  focus: string;
  /** Direction of the shade under the text on wide screens. */
  shade: string;
};

/** A backdrop photo with no frame: its edges fade into the page. */
function MeltedPhoto({ src, alt, className, focus, shade }: MeltedPhotoProps) {
  return (
    <div className={`melt absolute -z-10 ${className}`}>
      <Image src={src} alt={alt} fill sizes="(min-width: 768px) 80rem, 120vw" className={`object-cover ${focus}`} />
      {/* A bright sky would show up as a box, so it darkens towards the top. */}
      <div className="absolute inset-0 bg-linear-to-b from-base-100 via-base-100/35 via-25% to-transparent to-50%" />
      <div className={`absolute inset-0 hidden from-base-100/80 via-base-100/35 via-45% to-transparent to-65% md:block ${shade}`} />
    </div>
  );
}
