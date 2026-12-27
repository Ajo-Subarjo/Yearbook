import { useEffect, useRef } from "react";
import "../styles/sejarah.css";

const EVENTS = [
  { date: "1908", description: "HCS berdiri, menempati gedung di Nyomplong (Pasundan)" },
  { date: "1921", description: "HCS pindah ke Kadasterweg" },
  { date: "23 AGT 1930", description: "Peletakan batu pertama oleh Jan Jacob Snor" },
  { date: "17 JAN 1931", description: "Gedung diresmikan pemakaiannya" },
  { date: "1960–1961", description: "SGB beralih fungsi menjadi SGA Negeri Sukabumi" },
  { date: "1961", description: "SMAN 1 Sukabumi sempat menempati gedung ini" },
  { date: "JUNI 1962", description: "SGA diubah menjadi SPG" },
  { date: "1964–1970", description: "Dibuka SPG C.I dan SPG C.II" },
  { date: "1990–1991", description: "SPG dialihfungsikan menjadi SMA Negeri 4" },
  { date: "1991–1992", description: "Seluruhnya siswa SMA, 15 rombongan belajar" },
];

function HistorySection({ number, title, children }) {
  return (
    <article className={`sejarah-section sejarah-section-${number}`}>
      <h2>{title}</h2>
      {children}
    </article>
  );
}

export default function SejarahPage() {
  const timelineRef = useRef(null);
  const eventsAreaRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    const timeline = timelineRef.current;
    const eventsArea = eventsAreaRef.current;
    const track = trackRef.current;
    const progress = progressRef.current;
    if (!timeline || !eventsArea || !track || !progress) return undefined;

    const updateTimeline = () => {
      const eventsAreaTop =
        eventsArea.getBoundingClientRect().top + window.scrollY;
      const timelineBottom =
        timeline.getBoundingClientRect().bottom + window.scrollY;
      const events = Array.from(timeline.querySelectorAll(".sejarah-event"));
      const markers = events
        .map((event) => event.querySelector(".sejarah-marker"))
        .filter(Boolean);
      if (markers.length === 0) return;

      const markerPositions = markers.map(
        (marker) =>
          marker.getBoundingClientRect().top +
          window.scrollY +
          marker.getBoundingClientRect().height / 2,
      );
      const firstMarkerTop = markerPositions[0];
      const lastMarkerTop = markerPositions[markerPositions.length - 1];
      track.style.top = `${firstMarkerTop - eventsAreaTop}px`;
      track.style.height = `${lastMarkerTop - firstMarkerTop}px`;
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const trackHeight = track.getBoundingClientRect().height;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const startScroll = Math.max(
        0,
        trackTop - window.innerHeight * 0.55,
      );
      const endScroll = Math.min(
        maxScroll,
        Math.max(startScroll + 1, timelineBottom - window.innerHeight * 0.55),
      );
      const scrollProgress = Math.max(
        0,
        Math.min((window.scrollY - startScroll) / (endScroll - startScroll), 1),
      );
      const linePosition =
        firstMarkerTop + (lastMarkerTop - firstMarkerTop) * scrollProgress;
      const lineHeight = Math.max(0, Math.min(linePosition - trackTop, trackHeight));

      progress.style.height = `${lineHeight}px`;
      events.forEach((event, index) => {
        event.classList.toggle(
          "is-revealed",
          linePosition + 2 >= markerPositions[index],
        );
      });
    };

    let updateFrame = 0;
    const scheduleUpdate = () => {
      cancelAnimationFrame(updateFrame);
      updateFrame = requestAnimationFrame(updateTimeline);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(timeline);
    resizeObserver.observe(eventsArea);
    const handleResize = () => {
      updateTimeline();
      scheduleUpdate();
    };
    window.addEventListener("scroll", updateTimeline, { passive: true });
    window.addEventListener("resize", handleResize);
    updateTimeline();
    scheduleUpdate();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(updateFrame);
      window.removeEventListener("scroll", updateTimeline);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <main className="sejarah-page">
      <header className="sejarah-heading">
        <h1>Sejarah</h1>
        <p className="sejarah-intro">Linimasa perjalanan sekolah dari masa ke masa.</p>
      </header>

      <div className="sejarah-layout">
        <HistorySection number="1" title="Gedung Heritage, Jejak Sejarah">
          <p>
            Tau gak sih ada sekolah SMA di Sukabumi yang punya gedung heritage
            dan masih kokoh berdiri sampai saat ini loh, ada yang tahu nama
            sekolahnya? Yap betul SMAN 4 Sukabumi. Dengan adanya gedung heritage
            yang masih tegak berdiri sampai sekarang menjadikan sekolah ini
            menjadi sekolah yang menarik ditelusuri sejarahnya, yuk kita simak
            sejarah menarik dari SMAN 4 Sukabumi.
          </p>
          <h3>Prasasti · Dinding Selatan</h3>
          <blockquote>
            “DE EERSTE STEEN GELEGD DOOR HET HOOFD DER SCHOOL JAN JACOB SNOR”
          </blockquote>
          <p>
            Peletakan batu pertama dilakukan oleh kepala sekolah bernama Jan
            Jacob Snor.
          </p>
          <p>
            Terletak di tengah kota Sukabumi dan berdiri di atas lahan seluas
            6.675 m², SMA Negeri 4 Kota Sukabumi memiliki sejarah unik dan
            panjang. Salah satu keunikan yang dimiliki SMAN 4 Sukabumi yakni
            adanya sebuah Prasasti yang menempel pada salah satu dinding sekolah
            bagian selatan dengan menggunakan bahasa Belanda yang berbunyi
            “DE EERSTE STEEN GELEGD DOOR HET HOOFD DER SCHOOL JAN JACOB SNOR”
            yang jika diartikan dalam bahasa Indonesia berarti “Peletakan Batu
            Pertama Dilakukan Oleh Kepala Sekolah Bernama Jan Jacob Snor”.
          </p>
          <p>
            Adapun cerita sejarah di balik peletakan batu pertama tersebut
            yakni dimulai pada tahun 1921, sebagaimana dilaporkan oleh L. de
            Steurs (Residen Priangan) tertanggal 2 Januari 1921, di Sukabumi
            telah berdiri dua buah Zendingschool dan sebuah sekolah partikelir
            yang bernama Hollandsch-Inlandscheschool (HCS). Sejak pendiriannya
            tahun 1908 HCS menempati gedung di Nyomplong (Pasundan), kemudian
            pindah ke Hotel Ploem sesudah membeli Hotel Ploem, kemudian tahun
            1921 pindah ke Kadasterweg. Gemeentelijk HCS/SMA 4 dibangun tahun
            1931, HCS de Xaveriusschool 1937 di samping Gereja Katolik Roma,
            dan HCS de Mariaschool 1934/Gedung SMAMY. HCS Gemeente dibangun
            mulai 23 Agustus 1930, diawali dengan peletakan batu pertama.
            Selesai dibangun dan diresmikan pemakaiannya 17 Januari 1931.
            Peresmian Hollands Chinese School dilakukan oleh Jan Jacob Snor.
          </p>
        </HistorySection>

        <section
          className="sejarah-timeline"
          ref={timelineRef}
          aria-label="Linimasa sejarah sekolah"
        >
          <h2 className="sejarah-section-label">LINIMASA</h2>
          <div className="sejarah-events-area" ref={eventsAreaRef}>
            <div className="sejarah-track" ref={trackRef} aria-hidden="true">
              <div className="sejarah-track-progress" ref={progressRef} />
            </div>
            <ol className="sejarah-events">
              {EVENTS.map((event) => (
                <li className="sejarah-event" key={`${event.date}-${event.description}`}>
                  <span className="sejarah-marker" aria-hidden="true" />
                  <article className="sejarah-card">
                    <p className="sejarah-date">{event.date}</p>
                    <h3>{event.description}</h3>
                  </article>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <HistorySection number="2" title="Dari Sekolah Guru ke SMAN 4">
          <h3>Awal pendirian &amp; era SGB</h3>
          <p>
            Gedung SMAN 4 Sukabumi dikaitkan dengan peletakan batu pertama oleh
            kepala sekolah pertama, Jan Jacob Snor, pada 23 Agustus 1930.
            Awalnya dipakai untuk SGB Negeri 1 Sukabumi sebelum seluruh SGB
            ditutup pada 1961 karena dinilai tidak lagi memadai untuk mencetak
            guru SD. Menjelang penutupan (tahun ajaran 1960–1961), fungsinya
            beralih menjadi SGA Negeri Sukabumi berdasarkan SK Menteri P dan K
            No. 333/1960.
          </p>
          <h3>Perpindahan SMAN 1 &amp; perubahan ke SPG</h3>
          <p>
            Pada 1961, SMAN 1 Sukabumi sempat menempati gedung ini sebelum
            pindah ke Jalan RH Didi Sukardi. Pada Juni 1962 (hasil Konferensi
            Kerja di Sukabumi), SGA berubah menjadi SPG. Untuk memenuhi
            kekurangan guru, pada 1964–1970 dibuka jalur SPG C.I dan SPG C.II,
            serta dua jurusan (SPGSD dan SPGTK).
          </p>
          <h3>Alih fungsi menjadi SMA Negeri 4</h3>
          <p>
            Mengacu pada Kepmendikbud No. 426/O/1991 tentang pengalihan
            SPG/SGOR menjadi SLTA, SPG Negeri Sukabumi dialihfungsikan menjadi
            SMA Negeri 4 Sukabumi pada tahun ajaran 1990–1991. Masa transisi
            1989–1990 sudah menerima siswa SMA kelas X sementara kelas XI–XII
            masih SPG, hingga pada 1991–1992 seluruhnya menjadi siswa SMA
            dengan 15 rombongan belajar.
          </p>
        </HistorySection>
      </div>
    </main>
  );
}
