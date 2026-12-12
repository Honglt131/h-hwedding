/** Wedding details used by the invitation cover, the gift box and the thank-you section. */

export const COUPLE = { groom: "Hoàng", bride: "Hồng" } as const;

/** Background music, started when a guest opens the invitation. The music button hides if the file is missing. */
export const MUSIC_SRC = "/assets/audio/wedding.mp3";

export type GiftAccount = {
  role: string;
  name: string;
  /** Leave the fields below as null until the details are ready; the card then says it is being updated. */
  bank: string | null;
  accountNumber: string | null;
  accountName: string | null;
  /** QR image exported from the banking app, e.g. "/assets/images/gift/groom-qr.png". */
  qr: string | null;
};

export const GIFT_ACCOUNTS: GiftAccount[] = [
  {
    role: "Cô dâu",
    name: COUPLE.bride,
    bank: "VietinBank — CN Sông Hàn",
    accountNumber: "106879238260",
    accountName: "LE THI HONG",
    qr: "/assets/images/gift/bride-qr.jpg",
  },
  {
    role: "Chú rể",
    name: COUPLE.groom,
    bank: "Vietcombank — PGD Cẩm Lệ",
    accountNumber: "0041000227292",
    accountName: "PHAM VAN HOANG",
    qr: "/assets/images/gift/groom-qr.jpg",
  },
];
