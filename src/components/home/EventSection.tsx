import styles from "./EventSection.module.css";

function WeddingRingsIcon() {
  return (
    <svg
      width="44"
      height="32"
      viewBox="0 0 64 46"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="23" cy="25" r="13" />
      <circle cx="23" cy="25" r="9.5" strokeWidth="1.2" opacity="0.6" />
      <circle cx="41" cy="25" r="13" />
      <circle cx="41" cy="25" r="9.5" strokeWidth="1.2" opacity="0.6" />
      <path d="M36 9l5-5 5 5-5 4z" fill="currentColor" fillOpacity="0.18" />
    </svg>
  );
}

export function EventSection() {
  return (
    <section className="wpo-event-section section-padding" id="event">
      <div className="container">
        <div className="wpo-section-title">
          <span>Lễ Cưới</span> <h2>Thời Gian &amp; Địa Điểm</h2>
        </div>{" "}
        <div className="wpo-event-wrap">
          <div className="row justify-content-center">
            <div className="col col-lg-5 col-md-6 col-12">
              <div className="wpo-event-item wow fadeInUp" data-wow-duration="1000ms">
                <div className="wpo-event-img">
                  <div className="wpo-event-img-inner">
                    <img src="/assets/images/event/1.jpg" alt="Tiệc Nhà Gái" />
                  </div>
                </div>{" "}
                <div className="wpo-event-text">
                  <div className="title">
                    <h2>Tiệc Nhà Gái</h2>
                  </div>{" "}
                  <div className={styles.cardBody}>
                    <p className={styles.lead}>
                      Lễ cưới nhà gái được tổ chức
                      <br />
                      vào lúc 10 giờ 30 phút
                    </p>
                    <p className={styles.weekday}>Thứ Bảy</p>
                    <div className={styles.dateRow}>
                      <span className={styles.dateSide}>Tháng 12</span>
                      <span className={styles.dateDay}>19</span>
                      <span className={styles.dateSide}>Năm 2026</span>
                    </div>
                    <p className={styles.lunar}>(Tức ngày 11 tháng 11 năm Bính Ngọ)</p>
                    <div className={styles.ringsWrap}>
                      <WeddingRingsIcon />
                    </div>
                    <p className={styles.venue}>Nhà Văn Hoá Thôn Cẩm Phú 2</p>
                    <p className={styles.address}>
                      Địa chỉ: Nhà văn hoá thôn Cẩm Phú 2, xã Gò Nổi, thành phố Đà Nẵng
                    </p>
                    <a
                      className={styles.mapLink}
                      href="https://www.google.com/maps/search/?api=1&query=Nh%C3%A0+v%C4%83n+h%C3%B3a+C%E1%BA%A9m+Ph%C3%BA+2+%C4%90i%E1%BB%87n+Phong+%C4%90i%E1%BB%87n+B%C3%A0n+Qu%E1%BA%A3ng+Nam"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Xem Bản Đồ
                    </a>
                  </div>
                </div>
              </div>
            </div>{" "}
            <div className="col col-lg-5 col-md-6 col-12">
              <div className="wpo-event-item wow fadeInUp" data-wow-duration="1200ms">
                <div className="wpo-event-img">
                  <div className="wpo-event-img-inner">
                    <img src="/assets/images/event/2.jpg" alt="Tiệc Nhà Trai" />
                  </div>
                </div>{" "}
                <div className="wpo-event-text">
                  <div className="title">
                    <h2>Tiệc Nhà Trai</h2>
                  </div>{" "}
                  <div className={styles.cardBody}>
                    <p className={styles.lead}>
                      Lễ cưới nhà trai được tổ chức
                      <br />
                      vào lúc 11 giờ 00 phút
                    </p>
                    <p className={styles.weekday}>Chủ Nhật</p>
                    <div className={styles.dateRow}>
                      <span className={styles.dateSide}>Tháng 12</span>
                      <span className={styles.dateDay}>20</span>
                      <span className={styles.dateSide}>Năm 2026</span>
                    </div>
                    <p className={styles.lunar}>(Tức ngày 12 tháng 11 năm Bính Ngọ)</p>
                    <div className={styles.ringsWrap}>
                      <WeddingRingsIcon />
                    </div>
                    <p className={styles.venue}>Nhà Hàng Tiệc Cưới Gia Hân</p>
                    <p className={styles.address}>
                      Địa chỉ: Lô 4-5-6 Đường 2 Tháng 9, phường Hoà Cường, thành phố Đà Nẵng
                    </p>
                    <a
                      className={styles.mapLink}
                      href="https://www.google.com/maps/search/?api=1&query=Nh%C3%A0+h%C3%A0ng+ti%E1%BB%87c+c%C6%B0%E1%BB%9Bi+Gia+H%C3%A2n+%C4%90%C3%A0+N%E1%BA%B5ng"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Xem Bản Đồ
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
