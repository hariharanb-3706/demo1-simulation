import { create } from 'zustand'

export type SimulationStep = 
  | 'idle'
  | 'accident-detected'
  | 'location-map'
  | 'emergency-dispatch'
  | 'responder-acceptance'
  | 'live-tracking'
  | 'hospital-alert'
  | 'treatment-update'
  | 'ngo-funding'
  | 'government-schemes'
  | 'final-status'

export interface Responder {
  id: string
  name: string
  type: 'ngo' | 'ambulance'
  distance: string
  status: 'available' | 'accepted' | 'on-the-way'
  avatar: string
}

export interface Hospital {
  id: string
  name: string
  distance: string
  bedsAvailable: number
  emergencyReady: boolean
}

export interface SimulationState {
  currentStep: SimulationStep
  accidentLocation: { lat: number; lng: number; address: string } | null
  responders: Responder[]
  selectedHospital: Hospital | null
  ambulanceProgress: number
  eta: string
  patientStatus: string
  medicines: string[]
  fundsProvided: number
  governmentSchemes: string[]
  timeline: { step: string; time: string; status: 'completed' | 'active' | 'pending' }[]
  lockedSteps: SimulationStep[]
  
  // Actions
  startSimulation: () => void
  nextStep: () => void
  goToStep: (step: SimulationStep) => void
  toggleLockStep: (step: SimulationStep) => void
  isStepLocked: (step: SimulationStep) => boolean
  canGoToStep: (step: SimulationStep) => boolean
  acceptResponder: (id: string) => void
  updateAmbulanceProgress: (progress: number) => void
  reset: () => void
}

const stepOrder: SimulationStep[] = [
  'idle',
  'accident-detected',
  'location-map',
  'emergency-dispatch',
  'responder-acceptance',
  'live-tracking',
  'hospital-alert',
  'treatment-update',
  'ngo-funding',
  'government-schemes',
  'final-status'
]

const initialResponders: Responder[] = [
  { id: '1', name: 'Rajesh Kumar', type: 'ambulance', distance: '2.3 km', status: 'available', avatar: 'RK' },
  { id: '2', name: 'City Care NGO', type: 'ngo', distance: '1.8 km', status: 'available', avatar: 'CC' },
  { id: '3', name: 'LifeLine Ambulance', type: 'ambulance', distance: '3.1 km', status: 'available', avatar: 'LL' },
  { id: '4', name: 'Health First NGO', type: 'ngo', distance: '2.5 km', status: 'available', avatar: 'HF' },
]

export const useSimulationStore = create<SimulationState>((set, get) => ({
  currentStep: 'idle',
  accidentLocation: null,
  responders: initialResponders,
  selectedHospital: null,
  ambulanceProgress: 0,
  eta: '8 min',
  patientStatus: '',
  medicines: [],
  fundsProvided: 0,
  governmentSchemes: [],
  timeline: [],
  lockedSteps: [],

  startSimulation: () => {
    set({
      currentStep: 'accident-detected',
      accidentLocation: {
        lat: 13.0827,
        lng: 80.2707,
        address: 'T. Nagar, Chennai'
      },
      timeline: [
        { step: 'Accident Detected', time: new Date().toLocaleTimeString(), status: 'active' }
      ]
    })
  },

  nextStep: () => {
    const { currentStep, timeline } = get()
    const currentIndex = stepOrder.indexOf(currentStep)
    if (currentIndex < stepOrder.length - 1) {
      const nextStep = stepOrder[currentIndex + 1]
      const stepNames: Record<SimulationStep, string> = {
        'idle': 'Idle',
        'accident-detected': 'Accident Detected',
        'location-map': 'Location Identified',
        'emergency-dispatch': 'Emergency Dispatched',
        'responder-acceptance': 'Responders Notified',
        'live-tracking': 'Live Tracking',
        'hospital-alert': 'Hospital Alerted',
        'treatment-update': 'Treatment Started',
        'ngo-funding': 'NGO Support',
        'government-schemes': 'Schemes Applied',
        'final-status': 'Patient Treated'
      }
      
      const updatedTimeline = timeline.map(t => ({ ...t, status: 'completed' as const }))
      
      let updates: Partial<SimulationState> = {
        currentStep: nextStep,
        timeline: [...updatedTimeline, { step: stepNames[nextStep], time: new Date().toLocaleTimeString(), status: 'active' }]
      }

      if (nextStep === 'hospital-alert') {
        updates.selectedHospital = {
          id: '1',
          name: 'AIIMS Chennai',
          distance: '3.8 km',
          bedsAvailable: 15,
          emergencyReady: true
        }
      }

      if (nextStep === 'treatment-update') {
        updates.patientStatus = 'Stable - Under observation'
        updates.medicines = ['Paracetamol 500mg', 'Crocin IV', 'Tetanus Injection', 'Antiseptic Dressing', 'Morphine IV']
      }

      if (nextStep === 'ngo-funding') {
        updates.fundsProvided = 50000
      }

      if (nextStep === 'government-schemes') {
        updates.governmentSchemes = [
          'Ayushman Bharat - Free treatment up to ₹5 lakhs',
          'PM-JAY Emergency Fund',
          'State Accident Relief Scheme',
          'Chief Minister Medical Assistance',
          'Fire Victim Relief Scheme'
        ]
      }

      set(updates)
    }
  },

  goToStep: (step: SimulationStep) => {
    const { lockedSteps, currentStep, timeline } = get()
    const targetIndex = stepOrder.indexOf(step)
    const currentIndex = stepOrder.indexOf(currentStep)
    
    // Can only go back to completed steps (not forward)
    if (targetIndex >= currentIndex || targetIndex < 0) return
    
    // Check if any step between target and current is locked
    for (let i = targetIndex; i < currentIndex; i++) {
      if (lockedSteps.includes(stepOrder[i])) return
    }
    
    const stepNames: Record<SimulationStep, string> = {
      'idle': 'Idle',
      'accident-detected': 'Accident Detected',
      'location-map': 'Location Identified',
      'emergency-dispatch': 'Emergency Dispatched',
      'responder-acceptance': 'Responders Notified',
      'live-tracking': 'Live Tracking',
      'hospital-alert': 'Hospital Alerted',
      'treatment-update': 'Treatment Started',
      'ngo-funding': 'NGO Support',
      'government-schemes': 'Schemes Applied',
      'final-status': 'Patient Treated'
    }
    
    // Rebuild timeline up to target step
    const newTimeline = timeline
      .slice(0, targetIndex)
      .map(t => ({ ...t, status: 'completed' as const }))
    
    newTimeline.push({
      step: stepNames[step],
      time: new Date().toLocaleTimeString(),
      status: 'active'
    })
    
    set({
      currentStep: step,
      timeline: newTimeline
    })
  },

  toggleLockStep: (step: SimulationStep) => {
    set(state => {
      const isLocked = state.lockedSteps.includes(step)
      return {
        lockedSteps: isLocked
          ? state.lockedSteps.filter(s => s !== step)
          : [...state.lockedSteps, step]
      }
    })
  },

  isStepLocked: (step: SimulationStep) => {
    return get().lockedSteps.includes(step)
  },

  canGoToStep: (step: SimulationStep) => {
    const { currentStep, lockedSteps } = get()
    const targetIndex = stepOrder.indexOf(step)
    const currentIndex = stepOrder.indexOf(currentStep)
    
    // Can only go back to completed steps
    if (targetIndex >= currentIndex || targetIndex < 0) return false
    
    // Check if any step between target and current is locked
    for (let i = targetIndex; i < currentIndex; i++) {
      if (lockedSteps.includes(stepOrder[i])) return false
    }
    
    return true
  },

  acceptResponder: (id: string) => {
    set(state => ({
      responders: state.responders.map(r => 
        r.id === id ? { ...r, status: 'accepted' } : r
      )
    }))
    setTimeout(() => {
      set(state => ({
        responders: state.responders.map(r => 
          r.id === id ? { ...r, status: 'on-the-way' } : r
        )
      }))
    }, 1000)
  },

  updateAmbulanceProgress: (progress: number) => {
    const remaining = Math.max(0, 8 - Math.floor(progress * 8 / 100))
    set({ 
      ambulanceProgress: progress,
      eta: `${remaining} min`
    })
  },

  reset: () => {
    set({
      currentStep: 'idle',
      accidentLocation: null,
      responders: initialResponders,
      selectedHospital: null,
      ambulanceProgress: 0,
      eta: '8 min',
      patientStatus: '',
      medicines: [],
      fundsProvided: 0,
      governmentSchemes: [],
      timeline: [],
      lockedSteps: []
    })
  }
}))
