"use client"

import { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Volume2, VolumeX, Mic, MicOff, Languages, ChevronDown, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

export type Language = 'en' | 'ta' | 'hi'

interface LanguageConfig {
  code: Language
  name: string
  nativeName: string
  flag: string
}

export const languages: LanguageConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
]

// Voice announcements for each step in different languages - SEN (Smart Emergency Network)
export const voiceAnnouncements: Record<string, Record<Language, string>> = {
  'accident-detected': {
    en: 'SEN Alert! Vehicle collision detected. Two vehicles involved. Initiating emergency response protocol.',
    ta: 'SEN எச்சரிக்கை! வாகன மோதல் கண்டறியப்பட்டது. இரண்டு வாகனங்கள் சம்பந்தப்பட்டுள்ளன. அவசர பதில் நெறிமுறை தொடங்கப்படுகிறது.',
    hi: 'SEN अलर्ट! वाहन टक्कर का पता चला। दो वाहन शामिल। आपातकालीन प्रतिक्रिया प्रोटोकॉल शुरू हो रहा है।'
  },
  'location-map': {
    en: 'Accident scene located via SEN sensors. GPS coordinates acquired. Calculating optimal route to City Hospital.',
    ta: 'SEN சென்சார்கள் மூலம் விபத்து இடம் கண்டறியப்பட்டது. GPS ஆயங்கள் பெறப்பட்டன. சிட்டி மருத்துவமனைக்கு சிறந்த வழியை கணக்கிடுகிறது.',
    hi: 'SEN सेंसर के माध्यम से दुर्घटना स्थल का पता लगाया गया। GPS निर्देशांक प्राप्त। सिटी अस्पताल के लिए इष्टतम मार्ग की गणना।'
  },
  'emergency-dispatch': {
    en: 'SEN emergency dispatch initiated. Ambulance, NGO services, and traffic police notified through the network.',
    ta: 'SEN அவசர அனுப்புதல் தொடங்கப்பட்டது. நெட்வொர்க் மூலம் ஆம்புலன்ஸ், NGO சேவைகள் மற்றும் போக்குவரத்து போலீஸுக்கு தெரிவிக்கப்பட்டது.',
    hi: 'SEN आपातकालीन डिस्पैच शुरू। नेटवर्क के माध्यम से एम्बुलेंस, NGO सेवाओं और ट्रैफिक पुलिस को सूचित किया गया।'
  },
  'responder-acceptance': {
    en: 'SEN responders notified. Multiple agencies on standby. Waiting for confirmation. Please stand by.',
    ta: 'SEN மீட்பர்களுக்கு தெரிவிக்கப்பட்டது. பல ஏஜென்சிகள் தயாராக உள்ளன. உறுதிப்படுத்தலுக்காக காத்திருக்கிறது.',
    hi: 'SEN प्रतिक्रियाकर्ताओं को सूचित किया गया। कई एजेंसियां तैयार। पुष्टि की प्रतीक्षा।'
  },
  'live-tracking': {
    en: 'SEN Ambulance en route to accident scene. Live GPS tracking activated. Estimated arrival in 8 minutes.',
    ta: 'SEN ஆம்புலன்ஸ் விபத்து இடத்திற்கு வழியில். நேரடி GPS கண்காணிப்பு செயல்படுத்தப்பட்டது. மதிப்பிடப்பட்ட வருகை 8 நிமிடங்களில்.',
    hi: 'SEN एम्बुलेंस दुर्घटना स्थल की ओर रास्ते में। लाइव GPS ट्रैकिंग सक्रिय। अनुमानित आगमन 8 मिनट में।'
  },
  'hospital-alert': {
    en: 'City Hospital alerted via SEN network. Emergency bed prepared. Trauma team on standby.',
    ta: 'SEN நெட்வொர்க் மூலம் சிட்டி மருத்துவமனைக்கு எச்சரிக்கை. அவசர படுக்கை தயாராக உள்ளது. அதிர்ச்சி குழு தயாராக உள்ளது.',
    hi: 'SEN नेटवर्क के माध्यम से सिटी अस्पताल को सूचित किया गया। आपातकालीन बेड तैयार। ट्रॉमा टीम तैयार।'
  },
  'treatment-update': {
    en: 'Treatment started. Patient condition stable. Vital signs monitored. Medicines administered successfully.',
    ta: 'சிகிச்சை தொடங்கப்பட்டது. நோயாளி நிலை நிலையானது. உயிர் அறிகுறிகள் கண்காணிக்கப்படுகின்றன. மருந்துகள் வெற்றிகரமாக வழங்கப்பட்டன.',
    hi: 'उपचार शुरू। मरीज की स्थिति स्थिर। जीवन संकेतों की निगरानी। दवाइयां सफलतापूर्वक दी गईं।'
  },
  'ngo-funding': {
    en: 'NGO funding secured through SEN coordination. 25,000 rupees approved for medical expenses.',
    ta: 'SEN ஒருங்கிணைப்பு மூலம் NGO நிதி உறுதி செய்யப்பட்டது. மருத்துவ செலவுகளுக்கு 25,000 ரூபாய் ஒப்புதல்.',
    hi: 'SEN समन्वय के माध्यम से NGO फंडिंग सुरक्षित। चिकित्सा खर्च के लिए 25,000 रुपये स्वीकृत।'
  },
  'government-schemes': {
    en: 'Government schemes applied via SEN. Ayushman Bharat and PM-JAY benefits activated for the patient.',
    ta: 'SEN மூலம் அரசாங்க திட்டங்கள் பயன்படுத்தப்பட்டன. நோயாளிக்கு ஆயுஷ்மான் பாரத் மற்றும் PM-JAY நன்மைகள் செயல்படுத்தப்பட்டன.',
    hi: 'SEN के माध्यम से सरकारी योजनाएं लागू। मरीज के लिए आयुष्मान भारत और PM-JAY लाभ सक्रिय।'
  },
  'final-status': {
    en: 'SEN emergency response complete. Patient successfully treated and stable. All agencies coordinated effectively.',
    ta: 'SEN அவசர பதில் முடிந்தது. நோயாளி வெற்றிகரமாக சிகிச்சை பெற்று நிலையானார். அனைத்து ஏஜென்சிகளும் திறம்பட ஒருங்கிணைக்கப்பட்டன.',
    hi: 'SEN आपातकालीन प्रतिक्रिया पूर्ण। मरीज का सफलतापूर्वक इलाज और स्थिर। सभी एजेंसियों का प्रभावी समन्वय।'
  }
}

interface VoiceAssistantProps {
  currentStep: string
  language: Language
  onLanguageChange: (lang: Language) => void
}

export function VoiceAssistant({ currentStep, language, onLanguageChange }: VoiceAssistantProps) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true)
  const [isListening, setIsListening] = useState(false)
  const [currentText, setCurrentText] = useState('')
  const [showTranscript, setShowTranscript] = useState(false)

  const speak = useCallback((text: string) => {
    if (!isVoiceEnabled || typeof window === 'undefined') return
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(text)
    
    // Set language
    const langMap: Record<Language, string> = {
      en: 'en-IN',
      ta: 'ta-IN',
      hi: 'hi-IN'
    }
    utterance.lang = langMap[language]
    utterance.rate = 0.9
    utterance.pitch = 1
    
    utterance.onstart = () => {
      setIsSpeaking(true)
      setCurrentText(text)
      setShowTranscript(true)
    }
    
    utterance.onend = () => {
      setIsSpeaking(false)
      setTimeout(() => setShowTranscript(false), 2000)
    }
    
    utterance.onerror = () => {
      setIsSpeaking(false)
    }
    
    window.speechSynthesis.speak(utterance)
  }, [isVoiceEnabled, language])

  // Speak when step changes
  useEffect(() => {
    if (currentStep && currentStep !== 'idle' && voiceAnnouncements[currentStep]) {
      const text = voiceAnnouncements[currentStep][language]
      speak(text)
    }
  }, [currentStep, language, speak])

  const toggleVoice = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
    }
    setIsVoiceEnabled(!isVoiceEnabled)
  }

  const toggleListening = () => {
    setIsListening(!isListening)
    // Voice recognition would go here (requires user permission and browser support)
  }

  const currentLanguage = languages.find(l => l.code === language) || languages[0]

  return (
    <div className="flex items-center gap-2">
      {/* Language Selector */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Languages className="h-4 w-4" />
            <span className="hidden sm:inline">{currentLanguage.nativeName}</span>
            <ChevronDown className="h-3 w-3 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => onLanguageChange(lang.code)}
              className="gap-2"
            >
              <span>{lang.flag}</span>
              <span>{lang.name}</span>
              <span className="text-muted-foreground">({lang.nativeName})</span>
              {language === lang.code && <Check className="h-4 w-4 ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Voice Toggle */}
      <Button
        variant={isVoiceEnabled ? "default" : "outline"}
        size="sm"
        onClick={toggleVoice}
        className={cn(
          "relative",
          isSpeaking && "ring-2 ring-primary ring-offset-2"
        )}
      >
        {isVoiceEnabled ? (
          <Volume2 className={cn("h-4 w-4", isSpeaking && "animate-pulse")} />
        ) : (
          <VolumeX className="h-4 w-4" />
        )}
        {isSpeaking && (
          <motion.span
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-success"
            animate={{ scale: [1, 1.3, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        )}
      </Button>

      {/* Mic Toggle (for future voice commands) */}
      <Button
        variant={isListening ? "default" : "outline"}
        size="sm"
        onClick={toggleListening}
        className={cn(
          isListening && "bg-destructive hover:bg-destructive/90"
        )}
      >
        {isListening ? (
          <Mic className="h-4 w-4 animate-pulse" />
        ) : (
          <MicOff className="h-4 w-4" />
        )}
      </Button>

      {/* Speaking Indicator Card */}
      <AnimatePresence>
        {showTranscript && currentText && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
          >
            <Card className="border-primary/20 bg-card/95 backdrop-blur-sm shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Volume2 className="h-5 w-5 text-primary animate-pulse" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-primary">Voice Assistant</span>
                      <span className="text-xs text-muted-foreground">• {currentLanguage.nativeName}</span>
                    </div>
                    <p className="text-sm text-foreground leading-relaxed">{currentText}</p>
                    {isSpeaking && (
                      <div className="flex gap-1 mt-2">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <motion.div
                            key={i}
                            className="h-1 w-1 rounded-full bg-primary"
                            animate={{ scaleY: [1, 2, 1] }}
                            transition={{
                              repeat: Infinity,
                              duration: 0.5,
                              delay: i * 0.1,
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Translations for UI elements
export const translations: Record<string, Record<Language, string>> = {
  'simulate': {
    en: 'Simulate Accident',
    ta: 'விபத்தை உருவகப்படுத்து',
    hi: 'दुर्घटना का अनुकरण करें'
  },
  'simulation': {
    en: 'Simulation',
    ta: 'உருவகப்படுத்துதல்',
    hi: 'सिमुलेशन'
  },
  'dashboard': {
    en: 'Dashboard',
    ta: 'டாஷ்போர்டு',
    hi: 'डैशबोर्ड'
  },
  'register': {
    en: 'Register',
    ta: 'பதிவு செய்',
    hi: 'पंजीकरण'
  },
  'reset': {
    en: 'Reset',
    ta: 'மீட்டமை',
    hi: 'रीसेट'
  },
  'activeSimulation': {
    en: 'ACTIVE SIMULATION',
    ta: 'செயலில் உள்ள உருவகம்',
    hi: 'सक्रिय सिमुलेशन'
  },
  'instantDetection': {
    en: 'Instant Detection',
    ta: 'உடனடி கண்டறிதல்',
    hi: 'तत्काल पहचान'
  },
  'gpsTracking': {
    en: 'GPS Tracking',
    ta: 'GPS கண்காணிப்பு',
    hi: 'GPS ट्रैकिंग'
  },
  'multiAgency': {
    en: 'Multi-Agency',
    ta: 'பல முகமை',
    hi: 'बहु-एजेंसी'
  },
  'fastResponse': {
    en: 'Fast Response',
    ta: 'விரைவான பதில்',
    hi: 'त्वरित प्रतिक्रिया'
  },
  'clickToStart': {
    en: 'Click the button above to start an emergency response simulation.',
    ta: 'அவசர பதில் உருவகப்படுத்துதலைத் தொடங்க மேலே உள்ள பொத்தானைக் கிளிக் செய்யவும்.',
    hi: 'आपातकालीन प्रतिक्रिया सिमुलेशन शुरू करने के लिए ऊपर दिए गए बटन पर क्लिक करें।'
  }
}

export function useTranslation(language: Language) {
  return useCallback((key: string) => {
    return translations[key]?.[language] || translations[key]?.['en'] || key
  }, [language])
}
