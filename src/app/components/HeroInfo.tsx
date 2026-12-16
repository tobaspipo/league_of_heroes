type HeroInfoProps = {
  name: string;
  image: string;
  superpower?: string;
};

export default function HeroInfo({ name, image, superpower }: HeroInfoProps) {
  return (
    <div className="hero-box">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt={name} />
      <p className="hero-name">{name}</p>
      {superpower && <p className="hero-power">{superpower}</p>}
    </div>
  );
}
