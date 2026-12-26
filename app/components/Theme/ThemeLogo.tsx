import Image from "next/image";

const logoSizes = {
  width: 1255,
  height: 1255,
};

export default function ThemeLogo({ className = "" }: { className?: string }) {
  return (
    <>
      <Image
        src="/assets/image/logo/logo_light.png"
        alt="Logo du portfolio"
        {...logoSizes}
        sizes="(max-width: 768px) 40px, 56px"
        className={`block dark:hidden ${className}`}
      />
      <Image
        src="/assets/image/logo/logo_dark.png"
        alt=""
        aria-hidden="true"
        {...logoSizes}
        sizes="(max-width: 768px) 40px, 56px"
        className={`hidden dark:block ${className}`}
      />
    </>
  );
}
