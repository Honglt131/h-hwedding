"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";
import styles from "./Gift.module.css";
import { GIFT_ACCOUNTS, type GiftAccount } from "./wedding";

/** "1234567890" -> "1234 5678 90", easier to read aloud or type into a banking app. */
function groupDigits(value: string): string {
  return value.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");
}

function GiftCard({ account }: { account: GiftAccount }) {
  const ready = Boolean(account.accountNumber);
  return (
    <div className={styles.card}>
      <p className={styles.role}>Mừng cưới {account.role.toLowerCase()}</p>
      <h3 className={styles.name}>{account.name}</h3>
      <div className={styles.qr}>
        {account.qr ? (
          <img src={account.qr} width={200} height={200} alt={`Mã QR chuyển khoản mừng cưới ${account.name}`} />
        ) : (
          <div className={styles.placeholder}>
            <i className="ti-gift" aria-hidden="true" />
            <span>Mã QR đang được cập nhật</span>
          </div>
        )}
      </div>
      {ready && account.accountNumber ? (
        <>
          {account.bank && <p className={styles.bank}>{account.bank}</p>}
          <p className={styles.number}>{groupDigits(account.accountNumber)}</p>
          {account.accountName && <p className={styles.holder}>{account.accountName}</p>}
          <CopyButton text={account.accountNumber.replace(/\s+/g, "")} label="Sao chép số tài khoản" />
        </>
      ) : (
        <p className={styles.pending}>Thông tin tài khoản đang được cập nhật</p>
      )}
    </div>
  );
}

export function GiftSection() {
  const [open, setOpen] = useState(false);

  return (
    <section className={`section-padding ${styles.section}`} id="gift">
      <div className="container">
        <div className="wpo-section-title">
          <span>Mừng Cưới</span> <h2>Hộp Mừng Cưới</h2>
        </div>
        <p className={styles.intro}>
          Sự hiện diện của bạn đã là món quà quý giá nhất. Nếu muốn gửi thêm lời chúc và món quà yêu thương đến cô
          dâu chú rể, bạn có thể xem thông tin bên dưới nhé!
        </p>

        <div className={styles.toggleWrap}>
          <button
            type="button"
            className={styles.toggleBtn}
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <i className="ti-gift" aria-hidden="true" />
            <span>{open ? "Thu Gọn Hộp Mừng Cưới" : "Mở Hộp Mừng Cưới"}</span>
          </button>
        </div>

        {open && (
          <div className={styles.cards}>
            {GIFT_ACCOUNTS.map((account) => (
              <GiftCard key={account.role} account={account} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
