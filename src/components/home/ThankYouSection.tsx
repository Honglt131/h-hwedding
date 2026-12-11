import styles from "./ThankYou.module.css";
import { COUPLE } from "./wedding";

/** Closing section: a photo of the couple waving and a thank-you note signed with their names. */
export function ThankYouSection() {
  return (
    <section className={`section-padding ${styles.section}`} id="thanks">
      <div className="container">
        <div className={styles.inner}>
          <div className={styles.photo}>
            <img
              src="/assets/images/invitation/thanks.jpg"
              width={400}
              height={500}
              alt={`${COUPLE.groom} và ${COUPLE.bride} vẫy tay chào`}
            />
          </div>
          <div className={styles.text}>
            <span className={styles.kicker}>Lời Cảm Ơn</span>
            <h2 className={styles.title}>Cảm Ơn Bạn</h2>
            <p>
              Cảm ơn bạn đã dành thời gian ghé thăm thiệp cưới của chúng tôi. Sự hiện diện và những lời chúc phúc
              của bạn là món quà ý nghĩa nhất trong ngày trọng đại này.
            </p>
            <p>Rất hân hạnh được đón tiếp bạn trong ngày vui!</p>
            <p className={styles.signature}>
              {COUPLE.groom} <span>&amp;</span> {COUPLE.bride}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
