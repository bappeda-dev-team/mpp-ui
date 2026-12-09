"use client"

import { useState, useTransition, type SubmitEvent } from "react"
import { useRouter } from "next/navigation"
import { getSession, signIn } from "next-auth/react"
import {
  ArrowRight,
  Eye,
  EyeOff,
  LogIn,
  Sparkles,
  UserPlus,
  UserRound,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { toast } from "sonner"

import styles from "@/app/home.module.css"
import CaptchaField from "@/app/login/_components/captcha-field"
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
import { clearAccount, leaveMykoAccount } from "@/app/myko/_lib/auth-session"
import { registerMykoAction } from "@/app/myko/actions"

type RegisterState = Omit<UserAccount, "jenisKelamin" | "nik"> & {
  jenisKelamin: "laki-laki" | "perempuan" | ""
  nik: string
  password: string
}

const emptyRegister: RegisterState = {
  nama: "",
  alamat: "",
  tempatLahir: "",
  tanggalLahir: "",
  email: "",
  noTelp: "",
  nik: "",
  jenisKelamin: "",
  password: "",
}

export default function AuthEntry() {
  const router = useRouter()
  const reduce = useReducedMotion()
  const [dialog, setDialog] = useState<"login" | "register" | null>(null)
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [captchaId, setCaptchaId] = useState("")
  const [captchaAnswer, setCaptchaAnswer] = useState("")
  const [captchaKey, setCaptchaKey] = useState(0)
  const [loginError, setLoginError] = useState("")
  const [isLoginPending, startLogin] = useTransition()
  const [register, setRegister] = useState<RegisterState>(emptyRegister)
  const [registerError, setRegisterError] = useState("")
  const [registerCaptchaId, setRegisterCaptchaId] = useState("")
  const [registerCaptchaAnswer, setRegisterCaptchaAnswer] = useState("")
  const [registerCaptchaKey, setRegisterCaptchaKey] = useState(0)
  const [isRegisterPending, startRegister] = useTransition()

  function handleCaptchaIdChange(id: string) {
    setCaptchaId(id)
    setCaptchaAnswer("")
  }

  function clearLoginFields() {
    setLoginPassword("")
    setShowLoginPassword(false)
    handleCaptchaIdChange("")
  }

  function openLogin() {
    clearLoginFields()
    setLoginError("")
    setCaptchaKey((key) => key + 1)
    setDialog("login")
  }

  function handleLogin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isLoginPending || !captchaId) return

    setLoginError("")
    startLogin(async () => {
      try {
        const result = await signIn("user-credentials", {
          redirect: false,
          callbackUrl: "/myko/antrian",
          email: loginEmail,
          password: loginPassword,
          captchaId,
          captchaAnswer,
        })

        if (!result?.ok || result.error) {
          setLoginError(
            result?.error && result.error !== "CredentialsSignin"
              ? result.error
              : "Email, kata sandi, atau kode captcha salah.",
          )
        } else {
          const session = await getSession({ broadcast: false })
          if (session?.user?.citizenAccount) {
            clearAccount()
            clearLoginFields()
            setDialog(null)
            router.push("/myko/antrian")
            return
          }
          setLoginError("Sesi login tidak tersedia. Silakan masuk kembali.")
        }
      } catch {
        setLoginError("Gagal menghubungi layanan login. Silakan coba lagi.")
      }
      handleCaptchaIdChange("")
      setCaptchaKey((key) => key + 1)
    })
  }

  function handleRegisterCaptchaIdChange(id: string) {
    setRegisterCaptchaId(id)
    setRegisterCaptchaAnswer("")
  }

  function resetRegisterCaptcha() {
    handleRegisterCaptchaIdChange("")
    setRegisterCaptchaKey((key) => key + 1)
  }

  function openRegister() {
    setRegisterError("")
    resetRegisterCaptcha()
    setDialog("register")
  }

  function handleRegister(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isRegisterPending || !registerCaptchaId) return

    if (register.jenisKelamin === "") {
      setRegisterError("Pilih jenis kelamin terlebih dahulu.")
      return
    }

    setRegisterError("")
    startRegister(async () => {
      try {
        const result = await registerMykoAction({
          nama: register.nama,
          alamat: register.alamat,
          email: register.email,
          nik: register.nik,
          jenis_kelamin: register.jenisKelamin === "laki-laki" ? "L" : "P",
          tempat_lahir: register.tempatLahir,
          tanggal_lahir: register.tanggalLahir,
          nomor_telepon: register.noTelp,
          password: register.password,
          captcha_id: registerCaptchaId,
          captcha_answer: registerCaptchaAnswer,
        })

        if (result.ok) {
          setRegister(emptyRegister)
          setLoginEmail(register.email.trim())
          toast.success("Akun berhasil dibuat. Silakan masuk.")
          openLogin()
          return
        }
        setRegisterError(result.message)
      } catch {
        setRegisterError("Gagal menghubungi layanan pendaftaran. Silakan coba lagi.")
      }
      resetRegisterCaptcha()
    })
  }

  function handleGuest() {
    void leaveMykoAccount().then(
      () => router.push("/myko/antrian"),
      () => toast.error("Gagal melanjutkan sebagai tamu. Silakan coba lagi."),
    )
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
          onClick={openLogin}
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
          onClick={openRegister}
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
        onOpenChange={(open) => {
          if (isLoginPending) return
          if (open) openLogin()
          else {
            clearLoginFields()
            setDialog(null)
          }
        }}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:max-w-md sm:p-8"
          showCloseButton={!isLoginPending}
        >
          <DialogHeader className="gap-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">
              Masuk ke akun Anda
            </DialogTitle>
            <DialogDescription className="text-base text-slate-600">
              Masuk agar data pemohon terisi otomatis.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleLogin}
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
                disabled={isLoginPending}
                className="h-11 rounded-xl text-base"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="login-password" className="text-sm font-medium text-slate-900">
                Kata sandi
              </Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showLoginPassword ? "text" : "password"}
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isLoginPending}
                  className="h-11 rounded-xl pr-12 text-base"
                  required
                />
                <button
                  type="button"
                  disabled={isLoginPending}
                  aria-label={
                    showLoginPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                  }
                  onClick={() => setShowLoginPassword((visible) => !visible)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-xl text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
                >
                  {showLoginPassword ? (
                    <EyeOff aria-hidden="true" className="size-4" />
                  ) : (
                    <Eye aria-hidden="true" className="size-4" />
                  )}
                </button>
              </div>
            </div>

            <CaptchaField
              key={captchaKey}
              disabled={isLoginPending}
              onCaptchaIdChange={handleCaptchaIdChange}
              captchaInputProps={{
                name: "captcha_answer",
                "aria-label": "Kode captcha",
                value: captchaAnswer,
                onChange: (event) => setCaptchaAnswer(event.target.value),
                required: true,
              }}
            />

            {loginError && (
              <p role="alert" className="text-sm text-destructive">{loginError}</p>
            )}

            <Button
              type="submit"
              disabled={isLoginPending || !captchaId}
              className="mt-2 h-12 w-full gap-2 rounded-xl text-base font-semibold"
            >
              {isLoginPending ? "Sedang masuk…" : "Masuk"}
              <ArrowRight className="h-5 w-5" />
            </Button>

            <p className="text-center text-sm text-slate-500">
              Belum punya akun?{" "}
              <button
                type="button"
                disabled={isLoginPending}
                onClick={() => {
                  clearLoginFields()
                  openRegister()
                }}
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
        onOpenChange={(open) => {
          if (isRegisterPending) return
          if (open) openRegister()
          else setDialog(null)
        }}
      >
        <DialogContent
          className="max-h-[90vh] overflow-y-auto rounded-2xl p-6 sm:max-w-2xl sm:p-8"
          showCloseButton={!isRegisterPending}
        >
          <DialogHeader className="gap-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight">
              Daftar akun baru
            </DialogTitle>
            <DialogDescription className="text-base text-slate-600">
              Lengkapi data diri untuk membuat akun warga.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={handleRegister}
            className="mt-2 flex flex-col gap-5"
          >
            <fieldset disabled={isRegisterPending} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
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

              <div className="flex flex-col gap-2 sm:col-span-2">
                <Label htmlFor="register-nik" className="text-sm font-medium text-slate-900">
                  NIK
                </Label>
                <Input
                  id="register-nik"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{16}"
                  maxLength={16}
                  value={register.nik}
                  onChange={(event) => updateRegister("nik", event.target.value.replace(/\D/g, ""))}
                  placeholder="16 digit NIK"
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
            </fieldset>

            <CaptchaField
              key={registerCaptchaKey}
              disabled={isRegisterPending}
              onCaptchaIdChange={handleRegisterCaptchaIdChange}
              captchaInputProps={{
                name: "captcha_answer",
                "aria-label": "Kode captcha",
                value: registerCaptchaAnswer,
                onChange: (event) => setRegisterCaptchaAnswer(event.target.value),
                required: true,
              }}
            />

            {registerError && (
              <p role="alert" className="text-sm text-destructive">{registerError}</p>
            )}

            <Button
              type="submit"
              disabled={isRegisterPending || !registerCaptchaId}
              className="h-12 w-full gap-2 rounded-xl text-base font-semibold"
            >
              {isRegisterPending ? "Sedang mendaftar…" : "Daftar"}
              <ArrowRight className="h-5 w-5" />
            </Button>

            <p className="text-center text-sm text-slate-500">
              Sudah punya akun?{" "}
              <button
                type="button"
                disabled={isRegisterPending}
                onClick={openLogin}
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
