"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowRight,
  LogIn,
  Sparkles,
  UserPlus,
  UserRound,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import styles from "@/app/home.module.css"
import { Button } from "@/components/admin/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/admin/ui/dialog"
import { Input } from "@/components/admin/ui/input"
import { Label } from "@/components/admin/ui/label"
import type { UserAccount } from "@/app/myko/antrian/comp/types"
import { clearAccount, saveAccount } from "@/app/myko/_lib/auth-session"

const demoAccount: UserAccount = {
  nama: "Budi Santoso",
  alamat: "Jl. Diponegoro No. 12, Ponorogo",
  tempatLahir: "Ponorogo",
  tanggalLahir: "1995-04-12",
  email: "budi.santoso@email.com",
  noTelp: "0812 3456 7890",
  jenisKelamin: "laki-laki",
}

type RegisterState = Omit<UserAccount, "jenisKelamin"> & {
  jenisKelamin: "laki-laki" | "perempuan" | ""
  password: string
}

const emptyRegister: RegisterState = {
  nama: "",
  alamat: "",
  tempatLahir: "",
  tanggalLahir: "",
  email: "",
  noTelp: "",
  jenisKelamin: "",
  password: "",
}

export default function AuthEntry() {
  const router = useRouter()
  const reduce = useReducedMotion()
  const [dialog, setDialog] = useState<"login" | "register" | null>(null)
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [register, setRegister] = useState<RegisterState>(emptyRegister)
  const [registerError, setRegisterError] = useState("")

  function completeAuth(account: UserAccount) {
    saveAccount(account)
    setDialog(null)
    router.push("/myko/antrian")
  }

  function handleLogin() {
    completeAuth({
      ...demoAccount,
      email: loginEmail.trim() === "" ? demoAccount.email : loginEmail.trim(),
    })
    setLoginPassword("")
  }

  function handleRegister() {
    if (register.jenisKelamin === "") {
      setRegisterError("Pilih jenis kelamin terlebih dahulu.")
      return
    }

    setRegisterError("")
    completeAuth({
      nama: register.nama,
      alamat: register.alamat,
      tempatLahir: register.tempatLahir,
      tanggalLahir: register.tanggalLahir,
      email: register.email,
      noTelp: register.noTelp,
      jenisKelamin: register.jenisKelamin,
    })
    setRegister(emptyRegister)
  }

  function handleGuest() {
    clearAccount()
    router.push("/myko/antrian")
  }

  function updateRegister(field: keyof RegisterState, value: string) {
    setRegister((prev) => ({ ...prev, [field]: value }) as RegisterState)
  }

  const motionProps = (index: number) => ({
    initial: reduce ? false : { y: 24, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: {
      duration: 0.8,
      delay: 0.14 + index * 0.08,
      ease: [0.16, 1, 0.3, 1] as const,
    },
    whileHover: reduce ? undefined : { y: -6 },
  })

  return (
    <>
      <div className={styles.authCards}>
        <motion.button
          type="button"
          className={`${styles.heroCard} ${styles.authCard}`}
          onClick={() => setDialog("login")}
          {...motionProps(0)}
        >
          <span className={styles.authCardBadge}>
            <Sparkles className="h-3 w-3" />
            Disarankan
          </span>
          <span className={styles.heroCardIcon} aria-hidden="true">
            <LogIn />
          </span>
          <p>Masuk</p>
          <small>Data diri terisi otomatis saat mengajukan nomor antrian.</small>
          <span className={styles.heroCardArrow} aria-hidden="true">
            <ArrowRight />
          </span>
        </motion.button>

        <motion.button
          type="button"
          className={`${styles.heroCard} ${styles.authCard}`}
          onClick={() => setDialog("register")}
          {...motionProps(1)}
        >
          <span className={styles.heroCardIcon} aria-hidden="true">
            <UserPlus />
          </span>
          <p>Daftar</p>
          <small>Buat akun baru agar kunjungan berikutnya lebih cepat.</small>
          <span className={styles.heroCardArrow} aria-hidden="true">
            <ArrowRight />
          </span>
        </motion.button>

        <motion.button
          type="button"
          className={`${styles.heroCard} ${styles.authCard}`}
          onClick={handleGuest}
          {...motionProps(2)}
        >
          <span className={styles.heroCardIcon} aria-hidden="true">
            <UserRound />
          </span>
          <p>Lanjut sebagai tamu</p>
          <small>Tanpa akun. Isi data diri pada langkah 4.</small>
          <span className={styles.heroCardArrow} aria-hidden="true">
            <ArrowRight />
          </span>
        </motion.button>
      </div>

      <p className="relative z-10 mt-4 text-center text-xs font-medium text-white/80">
        Masuk agar data diri tidak perlu diisi ulang.
      </p>

      <Dialog
        open={dialog === "login"}
        onOpenChange={(open) => setDialog(open ? "login" : null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:max-w-md sm:p-8">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">
              Masuk ke akun Anda
            </DialogTitle>
            <DialogDescription className="text-base text-slate-600">
              Tampilan demo tanpa backend. Gunakan email dan kata sandi apa
              saja untuk mencoba.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleLogin()
            }}
            className="mt-2 flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="login-email" className="text-sm font-medium text-slate-900">
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                placeholder="nama@email.com"
                autoComplete="email"
                className="h-11 rounded-xl text-base"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="login-password" className="text-sm font-medium text-slate-900">
                Kata sandi
              </Label>
              <Input
                id="login-password"
                type="password"
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="h-11 rounded-xl text-base"
                required
              />
            </div>

            <Button
              type="submit"
              className="mt-2 h-12 w-full gap-2 rounded-xl text-base font-semibold"
            >
              Masuk & lanjutkan
              <ArrowRight className="h-5 w-5" />
            </Button>

            <p className="text-center text-sm text-slate-500">
              Belum punya akun?{" "}
              <button
                type="button"
                onClick={() => setDialog("register")}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Daftar sekarang
              </button>
            </p>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialog === "register"}
        onOpenChange={(open) => setDialog(open ? "register" : null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:max-w-2xl sm:p-8">
          <DialogHeader className="gap-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">
              Daftar akun baru
            </DialogTitle>
            <DialogDescription className="text-base text-slate-600">
              Lengkapi data diri Anda. Data ini akan terisi otomatis pada
              langkah 4.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              handleRegister()
            }}
            className="mt-2 flex flex-col gap-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="register-nama" className="text-sm font-medium text-slate-900">
                  Nama lengkap
                </Label>
                <Input
                  id="register-nama"
                  type="text"
                  value={register.nama}
                  onChange={(event) => updateRegister("nama", event.target.value)}
                  placeholder="Sesuai identitas"
                  autoComplete="name"
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="register-email" className="text-sm font-medium text-slate-900">
                  Email
                </Label>
                <Input
                  id="register-email"
                  type="email"
                  value={register.email}
                  onChange={(event) => updateRegister("email", event.target.value)}
                  placeholder="nama@email.com"
                  autoComplete="email"
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="register-telp" className="text-sm font-medium text-slate-900">
                  Nomor telepon
                </Label>
                <Input
                  id="register-telp"
                  type="tel"
                  value={register.noTelp}
                  onChange={(event) => updateRegister("noTelp", event.target.value)}
                  placeholder="08xx xxxx xxxx"
                  autoComplete="tel"
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="register-alamat" className="text-sm font-medium text-slate-900">
                  Alamat
                </Label>
                <Input
                  id="register-alamat"
                  type="text"
                  value={register.alamat}
                  onChange={(event) => updateRegister("alamat", event.target.value)}
                  placeholder="Alamat lengkap"
                  autoComplete="address-line1"
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="register-tempat" className="text-sm font-medium text-slate-900">
                  Tempat lahir
                </Label>
                <Input
                  id="register-tempat"
                  type="text"
                  value={register.tempatLahir}
                  onChange={(event) => updateRegister("tempatLahir", event.target.value)}
                  placeholder="Contoh: Ponorogo"
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="register-tanggal" className="text-sm font-medium text-slate-900">
                  Tanggal lahir
                </Label>
                <Input
                  id="register-tanggal"
                  type="date"
                  value={register.tanggalLahir}
                  onChange={(event) => updateRegister("tanggalLahir", event.target.value)}
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label className="text-sm font-medium text-slate-900">
                  Jenis kelamin
                </Label>
                <div className="flex flex-wrap gap-2">
                  {(["laki-laki", "perempuan"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={register.jenisKelamin === value}
                      onClick={() =>
                        setRegister((prev) => ({ ...prev, jenisKelamin: value }))
                      }
                      className={`h-11 flex-1 rounded-xl border px-4 text-sm font-medium transition ${
                        register.jenisKelamin === value
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {value === "laki-laki" ? "Laki-laki" : "Perempuan"}
                    </button>
                  ))}
                </div>
                {registerError !== "" && (
                  <p className="text-sm text-red-600">{registerError}</p>
                )}
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="register-password" className="text-sm font-medium text-slate-900">
                  Kata sandi
                </Label>
                <Input
                  id="register-password"
                  type="password"
                  value={register.password}
                  onChange={(event) => updateRegister("password", event.target.value)}
                  placeholder="Minimal 8 karakter"
                  autoComplete="new-password"
                  minLength={8}
                  className="h-11 rounded-xl text-base"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="h-12 w-full gap-2 rounded-xl text-base font-semibold"
            >
              Daftar & lanjutkan
              <ArrowRight className="h-5 w-5" />
            </Button>

            <p className="text-center text-sm text-slate-500">
              Sudah punya akun?{" "}
              <button
                type="button"
                onClick={() => setDialog("login")}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Masuk
              </button>
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
