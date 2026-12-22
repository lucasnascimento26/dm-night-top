"use client";

import { createPortal } from "react-dom";

export default function PopupAmigoSecreto({ onClose }: { onClose: () => void }) {
  // portal: o pop-up cobre a tela toda, por cima do cartão e do rodapé
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl border border-pink-500 bg-zinc-900 p-6 text-center text-white">
        <h2 className="mb-3 text-xl font-bold">🎅 HO-HO-HO... TEM ALGO ERRADO!</h2>
        <p className="mb-5">
          Por conta do amigo secreto, as mensagens de hoje são exclusivamente
          para quem está na lista do amigo secreto. Esse número não está nela.
        </p>
        <button type="button" onClick={onClose} className="rounded-full bg-pink-600 px-6 py-2 font-semibold">
          Entendi
        </button>
      </div>
    </div>,
    document.body
  );
}
