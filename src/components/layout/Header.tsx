import { Button } from "@/components/ui/button"
import { HeartPulse, Phone } from "lucide-react"

export function Header() {
  return (
    <header className="bg-gradient-to-r from-[#FFB347] to-[#FFDA63] shadow-md sticky top-0 z-50">
      <div className="container mx-auto flex justify-between items-center p-4">
        <div className="flex items-center gap-3">
          <HeartPulse className="h-8 w-8 text-white" />
          <h1 className="font-headline text-3xl font-bold text-white tracking-tight">
            Health Buddy
          </h1>
        </div>
        <Button className="bg-[#E57373] hover:bg-[#d46a6a] text-white font-bold text-base rounded-lg shadow-lg transition-transform transform hover:scale-105">
          <Phone className="mr-2 h-5 w-5" />
          Emergency Call
        </Button>
      </div>
    </header>
  )
}
