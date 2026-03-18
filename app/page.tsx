"use client"

// Smart Emergency Network (SEN) - Main Application
// Professional emergency response platform with multi-language support
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle, LayoutDashboard, UserPlus, Zap, Clock, MapPin, Users, Menu, X, Activity, Shield, Wifi, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { useSimulationStore } from "@/lib/simulation-store"
import {
  AccidentDetected,
  LocationMap,
  EmergencyDispatch,
  ResponderAcceptance,
  LiveTracking,
  HospitalAlert,
  TreatmentUpdate,
  NGOFunding,
  GovernmentSchemes,
  FinalStatus,
  AccidentProvider
} from "@/components/simulation-steps"
import { RegistrationModule } from "@/components/registration-forms"
import { StatsPanel, ActivityFeed, NGOPanel, HospitalPanel, SystemHealth } from "@/components/dashboard-panels"
import { VoiceAssistant, Language, useTranslation, translations } from "@/components/voice-assistant"

// Simple SEN Logo - White background with blinking red heart
function SENLogo({ className = "", size = "default" }: { className?: string, size?: "small" | "default" | "large" }) {
  const sizes = {
    small: { container: "h-8 w-8", icon: "h-4 w-4" },
    default: { container: "h-10 w-10", icon: "h-5 w-5" },
    large: { container: "h-16 w-16", icon: "h-8 w-8" }
  }
  const s = sizes[size]
  
  return (
    <div className={`relative ${className}`}>
      <div className={`relative ${s.container} flex items-center justify-center rounded-lg bg-white border border-border shadow-sm`}>
        {/* Blinking red heart */}
        <motion.div
          animate={{ 
            scale: [1, 1.15, 1],
            opacity: [1, 0.8, 1]
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 0.8,
            ease: "easeInOut"
          }}
        >
          <Heart className={`${s.icon} text-red-500 fill-red-500`} />
        </motion.div>
      </div>
    </div>
  )
}

function SimulationStart({ language }: { language: Language }) {
  const { startSimulation } = useSimulationStore()
  const t = useTranslation(language)
  
  const features = [
    { icon: Zap, labelKey: 'instantDetection', desc: { en: 'Auto-detect accidents', ta: 'விபத்துகளை தானாக கண்டறி', hi: 'दुर्घटनाओं का स्वत: पता लगाएं' } },
    { icon: MapPin, labelKey: 'gpsTracking', desc: { en: 'Real-time location', ta: 'நிகழ்நேர இருப்பிடம்', hi: 'रीयल-टाइम स्थान' } },
    { icon: Users, labelKey: 'multiAgency', desc: { en: 'Coordinated response', ta: 'ஒருங்கிணைந்த பதில்', hi: 'समन्वित प्रतिक्रिया' } },
    { icon: Clock, labelKey: 'fastResponse', desc: { en: 'Under 8 minutes', ta: '8 நிமிடங்களுக்குள்', hi: '8 मिनट के अंदर' } },
  ]
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center py-8 md:py-12 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
        className="mb-8"
      >
        <div className="relative">
          {/* Outer pulsing rings */}
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0.1, 0.6] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="absolute inset-0 rounded-full bg-destructive/30"
            style={{ width: 180, height: 180, left: -30, top: -30 }}
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }}
            className="absolute inset-0 rounded-full bg-destructive/20"
            style={{ width: 220, height: 220, left: -50, top: -50 }}
          />
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.05, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5, delay: 0.6 }}
            className="absolute inset-0 rounded-full bg-destructive/10"
            style={{ width: 260, height: 260, left: -70, top: -70 }}
          />
          
          {/* Main SIMULATE button with blinking red alert triangle */}
          <Button
            onClick={startSimulation}
            size="lg"
            className="relative h-28 w-28 md:h-32 md:w-32 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-xl shadow-destructive/40"
          >
            <div className="flex flex-col items-center gap-1">
              <motion.div
                animate={{ 
                  scale: [1, 1.2, 1],
                  opacity: [1, 0.7, 1]
                }}
                transition={{ repeat: Infinity, duration: 0.8 }}
              >
                <AlertTriangle className="h-10 w-10 md:h-12 md:w-12" />
              </motion.div>
              <span className="text-xs md:text-sm font-bold tracking-wide">
                {language === 'ta' ? 'உருவகப்படுத்து' : language === 'hi' ? 'अनुकरण' : 'SIMULATE'}
              </span>
            </div>
          </Button>
        </div>
      </motion.div>
      
      <h2 className="text-xl md:text-2xl font-bold text-balance">{t('simulate')}</h2>
      <p className="mt-2 max-w-md text-muted-foreground text-pretty text-sm md:text-base px-4">
        {translations['clickToStart'][language]}
      </p>
      
      <div className="mt-8 grid grid-cols-2 gap-3 md:gap-4 md:grid-cols-4 w-full max-w-2xl px-4">
        {features.map((feature, index) => (
          <motion.div
            key={feature.labelKey}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1 }}
            className="flex flex-col items-center rounded-lg border bg-card p-3 md:p-4 text-center"
          >
            <feature.icon className="h-5 w-5 md:h-6 md:w-6 text-primary" />
            <p className="mt-2 text-xs md:text-sm font-medium">{t(feature.labelKey)}</p>
            <p className="text-[10px] md:text-xs text-muted-foreground">{feature.desc[language]}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

function SimulationViewContent({ language }: { language: Language }) {
  const { currentStep, goToStep, canGoToStep } = useSimulationStore()
  
  const stepComponents: Record<string, React.ReactNode> = {
    'idle': <SimulationStart language={language} />,
    'accident-detected': <AccidentDetected />,
    'location-map': <LocationMap />,
    'emergency-dispatch': <EmergencyDispatch />,
    'responder-acceptance': <ResponderAcceptance />,
    'live-tracking': <LiveTracking />,
    'hospital-alert': <HospitalAlert />,
    'treatment-update': <TreatmentUpdate />,
    'ngo-funding': <NGOFunding />,
    'government-schemes': <GovernmentSchemes />,
    'final-status': <FinalStatus />
  }
  
  const stepLabels: Record<Language, { key: string; label: string; num: number }[]> = {
    en: [
      { key: 'accident-detected', label: 'Detected', num: 1 },
      { key: 'location-map', label: 'Located', num: 2 },
      { key: 'emergency-dispatch', label: 'Dispatch', num: 3 },
      { key: 'responder-acceptance', label: 'Respond', num: 4 },
      { key: 'live-tracking', label: 'Track', num: 5 },
      { key: 'hospital-alert', label: 'Hospital', num: 6 },
      { key: 'treatment-update', label: 'Treatment', num: 7 },
      { key: 'ngo-funding', label: 'Support', num: 8 },
      { key: 'government-schemes', label: 'Schemes', num: 9 },
      { key: 'final-status', label: 'Complete', num: 10 },
    ],
    ta: [
      { key: 'accident-detected', label: 'கண்டறிந்தது', num: 1 },
      { key: 'location-map', label: 'இடம்', num: 2 },
      { key: 'emergency-dispatch', label: 'அனுப்பு', num: 3 },
      { key: 'responder-acceptance', label: 'பதில்', num: 4 },
      { key: 'live-tracking', label: 'கண்காணி', num: 5 },
      { key: 'hospital-alert', label: 'மருத்துவமனை', num: 6 },
      { key: 'treatment-update', label: 'சிகிச்சை', num: 7 },
      { key: 'ngo-funding', label: 'ஆதரவு', num: 8 },
      { key: 'government-schemes', label: 'திட்டங்கள்', num: 9 },
      { key: 'final-status', label: 'முடிந்தது', num: 10 },
    ],
    hi: [
      { key: 'accident-detected', label: 'पता चला', num: 1 },
      { key: 'location-map', label: 'स्थान', num: 2 },
      { key: 'emergency-dispatch', label: 'भेजें', num: 3 },
      { key: 'responder-acceptance', label: 'प्रतिक्रिया', num: 4 },
      { key: 'live-tracking', label: 'ट्रैक', num: 5 },
      { key: 'hospital-alert', label: 'अस्पताल', num: 6 },
      { key: 'treatment-update', label: 'उपचार', num: 7 },
      { key: 'ngo-funding', label: 'सहायता', num: 8 },
      { key: 'government-schemes', label: 'योजनाएं', num: 9 },
      { key: 'final-status', label: 'पूर्ण', num: 10 },
    ]
  }
  
  const labels = stepLabels[language]
  const currentStepIndex = labels.findIndex(s => s.key === currentStep)
  
  return (
    <div className="space-y-4 md:space-y-6">
      {currentStep !== 'idle' && (
        <Card className="overflow-hidden">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center justify-between overflow-x-auto pb-2 gap-1">
              {labels.map((step, index) => {
                const isActive = step.key === currentStep
                const isCompleted = index < currentStepIndex
                const canClick = isCompleted && canGoToStep(step.key as Parameters<typeof goToStep>[0])
                
                return (
                  <div key={step.key} className="flex items-center">
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => canClick && goToStep(step.key as Parameters<typeof goToStep>[0])}
                        disabled={!canClick}
                        className={`flex h-6 w-6 md:h-8 md:w-8 items-center justify-center rounded-full text-[10px] md:text-xs font-medium transition-all ${
                          isActive ? 'bg-primary text-primary-foreground' :
                          isCompleted ? 'bg-success text-success-foreground hover:scale-110 hover:ring-2 hover:ring-success/50 cursor-pointer' :
                          'bg-muted text-muted-foreground'
                        }`}
                        title={canClick ? 'Click to go back to this step' : ''}
                      >
                        {step.num}
                      </button>
                      <span className={`mt-1 text-[8px] md:text-[10px] whitespace-nowrap ${
                        isActive ? 'text-primary font-medium' :
                        isCompleted ? 'text-success' :
                        'text-muted-foreground'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                    {index < labels.length - 1 && (
                      <div className={`mx-0.5 md:mx-1 h-0.5 w-2 md:w-4 lg:w-8 ${
                        isCompleted ? 'bg-success' : 'bg-muted'
                      }`} />
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
      
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {stepComponents[currentStep]}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

// Wrapper that provides AccidentContext
function SimulationView({ language }: { language: Language }) {
  return (
    <AccidentProvider>
      <SimulationViewContent language={language} />
    </AccidentProvider>
  )
}

function DashboardView() {
  return (
    <div className="space-y-4 md:space-y-6">
      <StatsPanel />
      <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityFeed />
        </div>
        <div>
          <SystemHealth />
        </div>
      </div>
      <div className="grid gap-4 md:gap-6 md:grid-cols-2">
        <NGOPanel />
        <HospitalPanel />
      </div>
    </div>
  )
}

// Mobile Navigation Component
function MobileNav({ 
  activeTab, 
  setActiveTab, 
  language, 
  t 
}: { 
  activeTab: string
  setActiveTab: (tab: string) => void
  language: Language
  t: (key: string) => string
}) {
  const [open, setOpen] = useState(false)
  
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="md:hidden">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72">
        <div className="flex items-center gap-3 mb-8">
          <SENLogo size="small" />
          <div>
            <h2 className="font-bold text-lg">SEN</h2>
            <p className="text-xs text-muted-foreground">Smart Emergency Network</p>
          </div>
        </div>
        <nav className="space-y-2">
          {[
            { id: 'simulation', icon: AlertTriangle, label: t('simulation') },
            { id: 'dashboard', icon: LayoutDashboard, label: t('dashboard') },
            { id: 'register', icon: UserPlus, label: t('register') },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id)
                setOpen(false)
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left transition-colors ${
                activeTab === item.id 
                  ? 'bg-primary text-primary-foreground' 
                  : 'hover:bg-muted'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}

export default function SmartEmergencyNetwork() {
  const [activeTab, setActiveTab] = useState('simulation')
  const [language, setLanguage] = useState<Language>('en')
  const { currentStep, reset } = useSimulationStore()
  const t = useTranslation(language)
  
  return (
    <div className="min-h-screen bg-background">
      {/* Header - Responsive */}
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-14 md:h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2 md:gap-3">
            <MobileNav 
              activeTab={activeTab} 
              setActiveTab={setActiveTab} 
              language={language}
              t={t}
            />
            <SENLogo size="small" className="md:hidden" />
            <SENLogo className="hidden md:block" />
            <div className="hidden sm:block">
              <h1 className="font-bold text-lg leading-none">SEN</h1>
              <p className="text-[10px] md:text-xs text-muted-foreground">
                {language === 'ta' ? 'ஸ்மார்ட் அவசர நெட்வொர்க்' : 
                 language === 'hi' ? 'स्मार्ट इमरजेंसी नेटवर्क' : 
                 'Smart Emergency Network'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 md:gap-2">
            {currentStep !== 'idle' && (
              <Badge variant="destructive" className="animate-pulse hidden sm:flex text-xs">
                {t('activeSimulation')}
              </Badge>
            )}
            {currentStep !== 'idle' && (
              <Badge variant="destructive" className="animate-pulse sm:hidden h-2 w-2 p-0 rounded-full" />
            )}
            {currentStep !== 'idle' && currentStep !== 'final-status' && (
              <Button variant="outline" size="sm" onClick={reset} className="text-xs h-8">
                {t('reset')}
              </Button>
            )}
            <VoiceAssistant 
              currentStep={currentStep} 
              language={language} 
              onLanguageChange={setLanguage}
            />
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="container mx-auto px-4 py-4 md:py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Desktop Tab Navigation */}
          <TabsList className="hidden md:grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="simulation" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              <span>{t('simulation')}</span>
            </TabsTrigger>
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span>{t('dashboard')}</span>
            </TabsTrigger>
            <TabsTrigger value="register" className="flex items-center gap-2">
              <UserPlus className="h-4 w-4" />
              <span>{t('register')}</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Mobile Tab Navigation - Bottom */}
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-sm">
            <TabsList className="grid w-full grid-cols-3 h-16 rounded-none bg-transparent">
              <TabsTrigger 
                value="simulation" 
                className="flex flex-col gap-1 h-full data-[state=active]:bg-primary/10 rounded-none"
              >
                <AlertTriangle className="h-5 w-5" />
                <span className="text-[10px]">{t('simulation')}</span>
              </TabsTrigger>
              <TabsTrigger 
                value="dashboard" 
                className="flex flex-col gap-1 h-full data-[state=active]:bg-primary/10 rounded-none"
              >
                <LayoutDashboard className="h-5 w-5" />
                <span className="text-[10px]">{t('dashboard')}</span>
              </TabsTrigger>
              <TabsTrigger 
                value="register" 
                className="flex flex-col gap-1 h-full data-[state=active]:bg-primary/10 rounded-none"
              >
                <UserPlus className="h-5 w-5" />
                <span className="text-[10px]">{t('register')}</span>
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="simulation" className="mt-0 pb-20 md:pb-0">
            <SimulationView language={language} />
          </TabsContent>
          
          <TabsContent value="dashboard" className="mt-0 pb-20 md:pb-0">
            <DashboardView />
          </TabsContent>
          
          <TabsContent value="register" className="mt-0 pb-20 md:pb-0">
            <div className="mx-auto max-w-2xl">
              <RegistrationModule />
            </div>
          </TabsContent>
        </Tabs>
      </main>
      
      {/* Footer - Desktop only */}
      <footer className="hidden md:block border-t bg-card/50 py-4">
        <div className="container mx-auto px-4 text-center text-xs text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            <Wifi className="h-3 w-3" />
            {language === 'ta' ? 'SEN - ஸ்மார்ட் அவசர நெட்வொர்க் • NGO, மருத்துவமனைகள் & அவசர சேவைகளை ஒருங்கிணைக்கிறது' :
             language === 'hi' ? 'SEN - स्मार्ट इमरजेंसी नेटवर्क • NGO, अस्पतालों और आपातकालीन सेवाओं का समन्वय' :
             'SEN - Smart Emergency Network • Coordinating NGOs, Hospitals & Emergency Services'}
          </p>
        </div>
      </footer>
    </div>
  )
}
