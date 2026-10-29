"use client"

import { ArrowRight, CheckCircle2, Star } from "lucide-react"
import { Button } from "@/components/admin/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card"
import { Label } from "@/components/admin/ui/label"
import { Textarea } from "@/components/admin/ui/textarea"

export default function StepRating({
  rating,
  hoveredRating,
  setRating,
  setHoveredRating,
  saran,
  setSaran,
  ratingSubmitted,
  onSubmit,
  onBuatBaru,
}: {
  rating: number
  hoveredRating: number
  setRating: (v: number) => void
  setHoveredRating: (v: number) => void
  saran: string
  setSaran: (v: string) => void
  ratingSubmitted: boolean
  onSubmit: () => void
  onBuatBaru: () => void
}) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-8">
      <Card className="w-full max-w-4xl border-slate-200 bg-white shadow-lg">
        <CardHeader className="flex flex-col items-center gap-6 px-6 py-10 text-center sm:px-10 sm:py-12 lg:px-12 lg:py-14">
          {ratingSubmitted ? (
            <>
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100 shadow-sm sm:h-28 sm:w-28 lg:h-32 lg:w-32">
                <CheckCircle2 className="h-14 w-14 text-emerald-600 sm:h-16 sm:w-16 lg:h-20 lg:w-20" />
              </div>
              <div className="flex flex-col items-center gap-3">
                <CardDescription className="text-lg uppercase tracking-[0.2em] text-emerald-700 sm:text-xl">
                  Terima Kasih
                </CardDescription>
                <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">
                  Penilaian Anda Telah Kami Terima
                </CardTitle>
                <p className="max-w-2xl text-lg text-slate-600 sm:text-xl">
                  Masukan Anda sangat berarti bagi peningkatan kualitas layanan kami.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col items-center gap-4">
                <CardDescription className="text-base uppercase tracking-wide text-slate-500 sm:text-lg">
                  Rating & Saran
                </CardDescription>
                <CardTitle className="text-3xl leading-tight sm:text-4xl lg:text-5xl">Beri Penilaian Layanan</CardTitle>
                <p className="max-w-2xl text-lg text-slate-600 sm:text-xl">
                  Bagaimana pengalaman Anda dalam mengambil nomor antrian hari ini?
                </p>
              </div>

              <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-8 py-8 sm:px-10 sm:py-10">
                <span className="text-lg font-medium text-slate-900 sm:text-xl">Klik Bintang untuk Memberi Rating</span>
                <div className="flex items-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const isFilled = star <= (hoveredRating || rating)
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        className="transition-transform duration-150 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-full p-1"
                        aria-label={`Beri rating ${star} bintang`}
                      >
                        <Star
                          className={`h-12 w-12 transition-colors duration-150 sm:h-14 sm:w-14 lg:h-16 lg:w-16 ${
                            isFilled ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"
                          }`}
                        />
                      </button>
                    )
                  })}
                </div>
                <span className="text-lg font-semibold text-slate-900 sm:text-xl">
                  {rating > 0 ? `${rating} dari 5 bintang` : "Belum ada rating dipilih"}
                </span>
              </div>

              <div className="flex w-full max-w-2xl flex-col gap-3 text-left">
                <Label htmlFor="saran" className="text-lg font-medium text-slate-900 sm:text-xl">
                  Saran & Masukan
                </Label>
                <Textarea
                  id="saran"
                  value={saran}
                  onChange={(e) => setSaran(e.target.value)}
                  placeholder="Tuliskan saran atau masukan Anda untuk peningkatan layanan..."
                  className="min-h-32 text-base shadow-sm sm:min-h-36 sm:text-lg"
                />
                <span className="text-sm text-slate-500 sm:text-base">
                  Opsional — saran dan masukan Anda bersifat rahasia dan hanya digunakan untuk perbaikan layanan
                </span>
              </div>

              <Button
                size="lg"
                onClick={onSubmit}
                disabled={rating === 0}
                className="h-14 gap-2 px-8 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:px-10 sm:text-xl"
              >
                Kirim Penilaian
                <ArrowRight className="h-6 w-6 sm:h-7 sm:w-7" />
              </Button>
            </>
          )}
        </CardHeader>

        {ratingSubmitted && (
          <CardContent className="flex flex-wrap items-center justify-center gap-4 px-6 pb-10 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14">
            <Button
              size="lg"
              onClick={onBuatBaru}
              className="h-14 gap-2 px-8 text-lg font-medium shadow-sm transition hover:scale-[1.01] active:scale-[0.995] sm:h-16 sm:px-10 sm:text-xl"
            >
              Ambil Antrian Baru
            </Button>
          </CardContent>
        )}
      </Card>
    </section>
  )
}
