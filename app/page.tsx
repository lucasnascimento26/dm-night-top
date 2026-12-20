// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import { Dancing_Script, Quicksand } from "next/font/google";
// import { HeartOutline, EnvelopeHeart, Diamond, CornerOrnament } from "./components/DamasIcons";
// import { OrnamentDivider, SparklesLayer, MessageForm } from "./components/DamasUI";
// import Loader from "./components/Loader";

// const script = Dancing_Script({ subsets: ["latin"], weight: ["600", "700"] });
// const body = Quicksand({ subsets: ["latin"], weight: ["400", "500", "600"] });

// export default function DamasDaNightPage() {
//   const [loading, setLoading] = useState(true);
//   const [isExiting, setIsExiting] = useState(false);

//   useEffect(() => {
//     const startExit = setTimeout(() => setIsExiting(true), 3200);
//     const removeLoader = setTimeout(() => setLoading(false), 3200 + 800);

//     return () => {
//       clearTimeout(startExit);
//       clearTimeout(removeLoader);
//     };
//   }, []);

//   return (
//     <>
//       {/* O loader fica POR CIMA da página (o Loader deve usar "fixed inset-0 z-50") */}
//       {loading && <Loader isExiting={isExiting} />}

//       {/* A página é renderizada desde o início, então a imagem já baixa durante o loader */}
//       <main
//         className={`${body.className} ${
//           loading ? "invisible" : "content-fade-in"
//         } relative flex min-h-[100dvh] w-full items-start justify-center overflow-hidden px-0 py-0 sm:items-center sm:px-4 sm:py-10`}
//         style={{
//           background:
//             "radial-gradient(60% 50% at 20% 10%, rgba(168,85,247,0.08) 0%, transparent 70%), radial-gradient(50% 45% at 85% 85%, rgba(236,72,153,0.06) 0%, transparent 70%), #05020a",
//         }}
//       >
//         {/* --------------- Cartão (moldura tipo mobile, fluida) --------------- */}
//         <div
//           className="relative isolate w-full max-w-[720px] min-h-[100dvh] overflow-hidden text-white sm:min-h-[860px] sm:rounded-[2.5rem] sm:border sm:border-fuchsia-400/15 sm:shadow-[0_0_60px_rgba(0,0,0,0.7)]"
//           style={{
//             background:
//               "linear-gradient(180deg, #07030c 0%, #0a0412 50%, #0c0516 100%)",
//           }}
//         >
//           {/* Imagem de fundo: cobre toda a largura e se dissolve no fundo */}
//           <div
//             className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[80%] min-h-[560px]"
//             aria-hidden="true"
//             style={{
//               WebkitMaskImage:
//                 "linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)",
//               maskImage:
//                 "linear-gradient(to bottom, #000 0%, #000 62%, transparent 100%)",
//             }}
//           >
//             <Image
//               src="/images/misteriosa-roxa.webp"
//               alt=""
//               fill
//               priority
//               quality={70}
//               sizes="(max-width: 720px) 100vw, 720px"
//               className="object-cover object-top"
//             />
//           </div>

//           {/* Véu de cor: escurece o centro (leitura) e mantém brilho roxo nas bordas */}
//           <div
//             className="pointer-events-none absolute inset-0 -z-10"
//             aria-hidden="true"
//             style={{
//               background:
//                 "linear-gradient(to right, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.55) 50%, rgba(0,0,0,0.7) 100%), linear-gradient(to bottom, rgba(5,2,10,0.25) 0%, rgba(5,2,10,0.5) 40%, rgba(5,2,10,0.85) 75%, rgba(5,2,10,0.97) 100%)",
//             }}
//           />

//           <div className="relative z-10 mx-auto w-full max-w-[520px] px-4 py-4 sm:px-5">
//             <SparklesLayer />

//             <CornerOrnament className="absolute -top-1 -left-1 h-14 w-14 text-fuchsia-400/50 sm:h-16 sm:w-16" />
//             <CornerOrnament className="absolute -top-1 -right-1 h-14 w-14 scale-x-[-1] text-fuchsia-400/50 sm:h-16 sm:w-16" />

//             <header className="relative z-10 pt-8 text-center">
//               <Image
//                 src="/images/marca-em-estilo-neon-rosa.webp"
//                 alt="Damas da Night"
//                 width={360}
//                 height={210}
//                 priority
//                 className="mx-auto h-auto w-[min(260px,68vw)] drop-shadow-[0_0_18px_rgba(255,47,208,0.45)]"
//               />

//               <OrnamentDivider />

//               <p className="bg-gradient-to-r from-pink-200 via-fuchsia-200 to-purple-200 bg-clip-text text-[clamp(11px,3.2vw,13px)] font-semibold tracking-[0.25em] text-transparent">
//                 AMIZADE &middot; RESPEITO &middot; DIVERSÃO
//               </p>

//               <div className="mt-2 flex items-center justify-center gap-3 text-fuchsia-500/60">
//                 <span className="h-px w-[18%] bg-gradient-to-r from-transparent to-fuchsia-400/70" />
//                 <Diamond className="h-2.5 w-2.5 text-fuchsia-300" />
//                 <span className="h-px w-[18%] bg-gradient-to-l from-transparent to-fuchsia-400/70" />
//               </div>
//             </header>

//             <section className="relative z-10 mt-6 text-center">
//               <div className="flex items-center justify-center gap-3">
//                 <EnvelopeHeart className="h-[4.5rem] w-[5.5rem] shrink-0 text-fuchsia-400 drop-shadow-[0_0_10px_rgba(232,121,249,0.7)] sm:h-20 sm:w-24" />
//                 <h2
//                   className={`${script.className} text-left text-[clamp(2.1rem,10vw,2.7rem)] font-bold leading-[0.95] text-fuchsia-200`}
//                   style={{
//                     textShadow:
//                       "0 0 6px rgba(255,160,230,0.9), 0 0 18px rgba(255,47,208,0.65), 0 0 36px rgba(168,85,247,0.5)",
//                   }}
//                 >
//                   Recadinho
//                   <span className="flex items-center gap-1 text-[0.85em] text-pink-200">
//                     do Coração
//                     <HeartOutline className="h-4 w-5 text-pink-400" />
//                   </span>
//                 </h2>
//               </div>

//               <OrnamentDivider />

//               {/* Painel de vidro para o texto ficar legível sobre a ilustração */}
//               <p className="mx-auto mt-3 max-w-[320px] rounded-2xl border border-fuchsia-300/15 bg-black/30 px-4 py-3 text-[clamp(14px,4vw,15px)] font-medium leading-relaxed text-purple-50 shadow-[0_4px_24px_rgba(0,0,0,0.35)] backdrop-blur-sm">
//                 Aqui você pode mandar sua mensagem de forma anônima. Pode ser um
//                 desabafo, um recado, uma indireta, um elogio ou apenas um
//                 pensamento...
//               </p>

//               <div className="mt-6 flex justify-center">
//                 <Image
//                   src="/images/mensagem-corada.webp"
//                   alt="O importante é falar o que sente!"
//                   width={480}
//                   height={140}
//                   sizes="(max-width: 440px) 90vw, 340px"
//                   className="h-auto w-full max-w-[340px] drop-shadow-[0_0_16px_rgba(244,63,160,0.45)]"
//                 />
//               </div>

//               <p className="mt-6 flex items-center justify-center gap-2 text-[clamp(10.5px,3vw,12px)] font-semibold tracking-wide text-pink-300">
//                 <HeartOutline className="h-3 w-3.5 shrink-0 text-pink-400" />
//                 <span>NA DAMAS DA NIGHT ATÉ O SILÊNCIO TEM VOZ...</span>
//                 <HeartOutline className="h-3 w-3.5 shrink-0 text-pink-400" />
//               </p>
//             </section>

//             <MessageForm />

//             <footer className="relative z-10 mt-6 pb-2 text-center">
//               <OrnamentDivider />
//               <p className="flex items-center justify-center gap-2 text-[12px] font-medium text-pink-200">
//                 <HeartOutline className="h-3 w-3.5 text-pink-400" />
//                 Respeito é regra, anonimato é opção!
//                 <HeartOutline className="h-3 w-3.5 text-pink-400" />
//               </p>
//             </footer>
//           </div>
//         </div>
//       </main>
//     </>
//   );
// }












// "use client";

// import { useEffect, useState } from "react";
// import Image from "next/image";
// import { HeartOutline, EnvelopeHeart, Diamond, CornerOrnament } from "./components/DamasIcons";
// import { OrnamentDivider, SparklesLayer, MessageForm } from "./components/DamasUI";
// import Loader from "./components/Loader";

// export default function DamasDaNightPage() {
//   const [loading, setLoading] = useState(true);
//   const [isExiting, setIsExiting] = useState(false);

//   useEffect(() => {
//     const startExit = setTimeout(() => setIsExiting(true), 3200);
//     const removeLoader = setTimeout(() => setLoading(false), 3200 + 800);

//     return () => {
//       clearTimeout(startExit);
//       clearTimeout(removeLoader);
//     };
//   }, []);

//   if (loading) return <Loader isExiting={isExiting} />;

//   return (
//     <main className="content-fade-in relative min-h-screen w-full overflow-hidden bg-[#07030c] flex justify-center items-start sm:items-center py-0 sm:py-10 px-0 sm:px-4">
//       {/* --------------- Cartão (moldura fixa tipo mobile) --------------- */}
//       <div className="relative isolate w-full max-w-[420px] min-h-screen sm:min-h-[860px] overflow-hidden sm:rounded-[2.5rem] sm:shadow-[0_0_60px_rgba(0,0,0,0.6)] text-white">
//         <div
//           className="absolute inset-0 -z-10 bg-no-repeat"
//           style={{
//             backgroundImage: "url('/images/misteriosa-roxa.webp')",
//             backgroundSize: "contain",
//             backgroundPosition: "left top",
//             backgroundRepeat: "no-repeat",
//           }}
//           aria-hidden="true"
//         />
//         <div
//           className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-black/25 via-black/55 to-black/70"
//           aria-hidden="true"
//         />

//         <div className="relative z-10 w-full px-2 py-4">
//           <SparklesLayer />

//           <CornerOrnament className="absolute -top-1 -left-1 w-16 h-16 text-fuchsia-500/50" />
//           <CornerOrnament className="absolute -top-1 -right-1 w-16 h-16 text-fuchsia-500/50 scale-x-[-1]" />

//           <header className="relative z-10 text-center pt-8">
//             <Image
//               src="/images/marca-em-estilo-neon-rosa.webp"
//               alt="Damas da Night"
//               width={360}
//               height={210}
//               priority
//               className="mx-auto h-auto w-[260px]"
//             />

//             <OrnamentDivider />

//             <p className="text-[13px] tracking-[0.25em] text-pink-200/90">
//               AMIZADE &middot; RESPEITO &middot; DIVERSÃO
//             </p>

//             <div className="mt-2 flex items-center justify-center gap-3 text-fuchsia-500/60">
//               <span className="h-px w-16 bg-gradient-to-r from-transparent to-fuchsia-500/60" />
//               <Diamond className="w-2.5 h-2.5 text-fuchsia-300" />
//               <span className="h-px w-16 bg-gradient-to-l from-transparent to-fuchsia-500/60" />
//             </div>
//           </header>

//           <section className="relative z-10 text-center px-2 mt-6">
//             <div className="flex items-center justify-center gap-3">
//               <EnvelopeHeart className="w-24 h-20 text-fuchsia-400" />
//               <h2
//                 className="font-script text-[2.6rem] leading-[0.95] text-fuchsia-300 text-left"
//                 style={{
//                   textShadow:
//                     "0 0 8px rgba(255,110,199,0.9), 0 0 22px rgba(255,47,208,0.6)",
//                 }}
//               >
//                 Recadinho
//                 <span className="flex items-center gap-1 text-4xl">
//                   do Coração
//                   <HeartOutline className="w-5 h-4 text-pink-400" />
//                 </span>
//               </h2>
//             </div>

//             <OrnamentDivider />

//             <p className="mx-auto mt-3 max-w-[300px] text-[15px] leading-relaxed text-purple-100/90">
//               Aqui você pode mandar sua mensagem de forma anônima. Pode ser um
//               desabafo, um recado, uma indireta, um elogio ou apenas um
//               pensamento...
//             </p>

//             <div className="mt-6 flex justify-center">
//               <Image
//                 src="/images/mensagem-corada.webp"
//                 alt="O importante é falar o que sente!"
//                 width={480}
//                 height={140}
//                 className="h-auto w-full max-w-[340px]"
//               />
//             </div>

//             <p className="mt-6 flex items-center justify-center gap-2 text-[12px] tracking-wide text-pink-300">
//               <HeartOutline className="w-3.5 h-3 text-pink-400" />
//               NA DAMAS DA NIGHT ATÉ O SILÊNCIO TEM VOZ...
//               <HeartOutline className="w-3.5 h-3 text-pink-400" />
//             </p>
//           </section>

//           <MessageForm />

//           <footer className="relative z-10 text-center mt-6 pb-2">
//             <OrnamentDivider />
//             <p className="flex items-center justify-center gap-2 text-[12px] text-pink-200">
//               <HeartOutline className="w-3.5 h-3 text-pink-400" />
//               Respeito é regra, anonimato é opção!
//               <HeartOutline className="w-3.5 h-3 text-pink-400" />
//             </p>
//           </footer>
//         </div>
//       </div>
//     </main>
//   );
// }






/*===========================================================================*/



import Image from "next/image";

export default function ChatTercasPage() {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#07030c] px-6 text-white">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 45% at 50% 40%, rgba(255,47,208,0.18), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-w-[420px] flex-col items-center text-center">
        <Image
          src="/images/marca-em-estilo-neon-rosa.webp"
          alt="Damas da Night"
          width={360}
          height={210}
          priority
          className="h-auto w-[260px]"
        />

        <h1
          className="font-script mt-10 text-[2.8rem] leading-[1.05] text-fuchsia-300"
          style={{
            textShadow:
              "0 0 8px rgba(255,110,199,0.9), 0 0 22px rgba(255,47,208,0.6)",
          }}
        >
          Aberto somente nas terças-feiras
        </h1>

        <p className="mt-6 text-[15px] leading-relaxed text-purple-100/90">
          Na Damas da Night até o silêncio tem voz... volte na terça!
        </p>
      </div>
    </main>
  );
}