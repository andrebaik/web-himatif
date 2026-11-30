import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '@/components/common/PageHeader'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const eras = [
  {
    period: '2014 - 2017',
    title: 'Era Awal',
    startYear: '2014',
    leaders: [
      { nama: 'Muhammad Rikza Nashrolloh', periode: '2014 - 2015' },
      { nama: 'Cecep Saepuloh', periode: '2015 - 2016' },
      { nama: 'Cecep Ilham Mudina', periode: '2016 - 2017' },
    ],
  },
  {
    period: '2017 - 2020',
    title: 'Era Konsolidasi',
    startYear: '2017',
    leaders: [
      { nama: 'M. Safik Aghna', periode: '2017 - 2018' },
      { nama: 'Fahmi Fadillah Septiana', periode: '2018 - 2019' },
      { nama: 'Aditia Agnan Fadillah', periode: '2019 - 2020' },
    ],
  },
  {
    period: '2020 - 2024',
    title: 'Era Transformasi',
    startYear: '2020',
    leaders: [
      { nama: 'Hari Ilham Nur Akbar', periode: '2020 - 2021' },
      { nama: 'Lutfi Abdurrahman Nashier', periode: '2021 - 2022' },
      { nama: 'Ramdan Ragmah Hidayat', periode: '2022 - 2023' },
      { nama: 'Muhammad Arif Syamsudin', periode: '2023 - 2024' },
    ],
  },
  {
    period: '2024 - 2027',
    title: 'Era Digital',
    startYear: '2024',
    leaders: [
      { nama: 'Gea Davids Khalik', periode: '2024 - 2025' },
      { nama: 'Sigit Firman Hakim', periode: '2025 - 2026' },
      { nama: 'Faujan Alamsyah', periode: '2026 - 2027' },
    ],
  },
]

const currentLeader = 'Faujan Alamsyah'

const milestones = [
  {
    date: '17 September 2012',
    event: 'HIMIF STTG disempurnakan menjadi HIMATIF STTG.',
  },
  {
    date: '10 September 2021',
    event: 'HIMATIF STTG bertransformasi menjadi HIMATIF ITG.',
  },
]

const tujuan = [
  'Mengembangkan potensi mahasiswa Informatika',
  'Meningkatkan kualitas sumber daya manusia',
  'Menjalin kerjasama antar mahasiswa dan alumni',
  'Mengabdi kepada masyarakat melalui teknologi',
]

const fungsi = [
  'Wadah pengembangan minat dan bakat',
  'Sarana komunikasi dan informasi',
  'Media pengabdian masyarakat',
  'Forum diskusi dan studi',
]

const programKerja = [
  {
    title: 'Informatics Academy',
    description:
      'Program pelatihan dan workshop untuk meningkatkan kompetensi mahasiswa di bidang teknologi informasi.',
  },
  {
    title: 'Startup Weekend',
    description:
      'Event kewirausahaan teknologi yang mendorong mahasiswa menciptakan solusi inovatif.',
  },
  {
    title: 'Pengabdian Masyarakat',
    description:
      'Program pengabdian yang memanfaatkan teknologi untuk membantu masyarakat sekitar.',
  },
]

export default function AboutPage() {
  useDocumentTitle('Tentang Kami')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <>
      <PageHeader
        title="Tentang Kami"
        description="Sejarah, tujuan, dan program kerja HIMATIF ITG, dari 2012 sampai sekarang."
      />

      <section aria-labelledby="sejarah-heading" className="pb-20 md:pb-28">
        <div className="mx-auto max-w-7xl px-4 grid gap-12 lg:grid-cols-[1fr_300px] lg:gap-20">
          <div>
            <h2 id="sejarah-heading" className="text-3xl md:text-4xl font-bold tracking-tight mb-8">
              Sejarah singkat
            </h2>
            <div className="max-w-2xl space-y-5 text-muted-foreground leading-relaxed">
              <p>
                HIMATIF berasal dari HIMIF STTG, yang disempurnakan menjadi HIMATIF STTG pada 17
                September 2012, lalu bertransformasi menjadi HIMATIF ITG pada 10 September 2021 dan
                aktif sampai sekarang.
              </p>
              <p>
                Himpunan Mahasiswa Teknik Informatika Institut Teknologi Garut adalah organisasi
                kemahasiswaan yang bernaung di bawah civitas akademika Institut Teknologi Garut.
                Organisasi ini menjadi wadah bagi mahasiswa Teknik Informatika untuk mengembangkan
                potensi diri, memperluas wawasan, serta berkontribusi di bidang akademik maupun
                non-akademik.
              </p>
              <p>
                Melalui HIMATIF, mahasiswa dibiasakan membangun solidaritas, meningkatkan kemampuan
                profesional, dan berperan aktif dalam kemajuan teknologi serta kehidupan kampus.
              </p>
            </div>
          </div>

          <dl className="lg:pt-20 space-y-8">
            {milestones.map((m) => (
              <div key={m.date}>
                <dt className="font-mono text-sm text-primary">{m.date}</dt>
                <dd className="mt-1 text-sm text-muted-foreground leading-relaxed">{m.event}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="ketua-heading" className="pb-20 md:pb-28">
        <div className="mx-auto max-w-7xl px-4">
          <h2 id="ketua-heading" className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Rangkaian ketua umum
          </h2>
          <p className="text-muted-foreground max-w-2xl mb-14">
            Tiga belas orang telah memimpin HIMATIF sejak 2014.
          </p>

          <div className="space-y-14">
            {eras.map((era) => (
              <div key={era.period} className="grid gap-6 md:grid-cols-[200px_1fr] md:gap-16">
                <div>
                  <p className="text-6xl font-bold tracking-tighter text-foreground">
                    {era.startYear}
                  </p>
                  <h3 className="mt-3 font-medium text-foreground">{era.title}</h3>
                  <p className="font-mono text-sm text-muted-foreground mt-0.5">{era.period}</p>
                </div>

                <ol className="border-t border-border">
                  {era.leaders.map((leader) => {
                    const isCurrent = leader.nama === currentLeader
                    return (
                      <li
                        key={leader.nama}
                        className={`flex items-baseline justify-between gap-4 py-4 border-b border-border ${
                          isCurrent ? 'bg-primary/5 -mx-4 px-4' : ''
                        }`}
                      >
                        <span
                          className={`font-medium leading-snug ${
                            isCurrent ? 'text-primary' : 'text-foreground'
                          }`}
                        >
                          {leader.nama}
                          {isCurrent && (
                            <span className="ml-3 text-xs font-normal text-muted-foreground">
                              menjabat sekarang
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-sm text-muted-foreground shrink-0">
                          {leader.periode}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="tujuan-heading" className="pb-20 md:pb-28">
        <div className="mx-auto max-w-7xl px-4">
          <h2 id="tujuan-heading" className="text-3xl md:text-4xl font-bold tracking-tight mb-14">
            Tujuan dan fungsi
          </h2>

          <div className="grid gap-12 md:grid-cols-2 lg:gap-20">
            <div>
              <h3 className="text-xl font-bold mb-6">Tujuan</h3>
              <ol className="border-t border-border">
                {tujuan.map((item, i) => (
                  <li key={item} className="flex gap-6 py-5 border-b border-border">
                    <span className="font-mono text-sm text-muted-foreground pt-0.5 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="leading-relaxed text-foreground/90">{item}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h3 className="text-xl font-bold mb-6">Fungsi</h3>
              <ol className="border-t border-border">
                {fungsi.map((item, i) => (
                  <li key={item} className="flex gap-6 py-5 border-b border-border">
                    <span className="font-mono text-sm text-muted-foreground pt-0.5 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <p className="leading-relaxed text-foreground/90">{item}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="program-heading" className="pb-24 md:pb-32">
        <div className="mx-auto max-w-7xl px-4">
          <h2 id="program-heading" className="text-3xl md:text-4xl font-bold tracking-tight mb-14">
            Program kerja unggulan
          </h2>

          <div className="border-t border-border">
            {programKerja.map((prog) => (
              <div
                key={prog.title}
                className="grid gap-2 py-8 border-b border-border md:grid-cols-[280px_1fr] md:gap-10"
              >
                <h3 className="text-2xl font-bold tracking-tight">{prog.title}</h3>
                <p className="max-w-2xl text-muted-foreground leading-relaxed">
                  {prog.description}
                </p>
              </div>
            ))}
          </div>

          <Link
            to="/pengurus"
            className="inline-block mt-12 text-primary underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
          >
            Lihat struktur pengurus saat ini
          </Link>
        </div>
      </section>
    </>
  )
}
