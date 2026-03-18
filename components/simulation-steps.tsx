"use client"

// Smart Emergency Network (SEN) - Simulation Steps
// Multi-accident simulation with road-only ambulance navigation
import React, { useEffect, useState, useCallback, createContext, useContext, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle, MapPin, Ambulance, Users, Navigation, Building2, Stethoscope, Heart, Landmark, CheckCircle2, Phone, Bell, Clock, Activity, Wifi, ZoomIn, ZoomOut, RotateCcw, Play, Home, Download, Share2, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useSimulationStore, type SimulationStep } from "@/lib/simulation-store"
import { 
  TimelineComponent, 
  SummaryCard, 
  StatusBadge, 
  IncidentOverview,
  MedicalSummary,
  FinancialSummary,
  AISummaryParagraph
} from "@/components/summary-components"
import { 
  generateAISummary, 
  downloadSummaryPDF, 
  sharePatientSummary,
  type PatientSummaryData 
} from "@/lib/summary-utils"

// Global accident context to share between steps
const AccidentContext = createContext<{
  accidentCount: number
  setAccidentCount: (count: number) => void
}>({ accidentCount: 1, setAccidentCount: () => {} })

export function AccidentProvider({ children }: { children: React.ReactNode }) {
  const [accidentCount, setAccidentCount] = useState(1)
  return (
    <AccidentContext.Provider value={{ accidentCount, setAccidentCount }}>
      {children}
    </AccidentContext.Provider>
  )
}

export function useAccidentContext() {
  return useContext(AccidentContext)
}

// Step transition wrapper
const StepWrapper = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -20, scale: 0.98 }}
    transition={{ type: "spring", stiffness: 300, damping: 30, mass: 1 }}
    className={className}
  >
    {children}
  </motion.div>
)



// Accident types configuration
interface AccidentConfig {
  id: number
  code: string
  type: 'car-crash' | 'motorcycle-tree' | 'house-fire' | 'lorry-pedestrian'
  label: string
  description: string
  position: { x: number; y: number }
  hospitalPath: { x: number; y: number }[]
  medicines: string[]
  schemes: string[]
  fundAmount: number
}

const ACCIDENTS: AccidentConfig[] = [
  { 
    id: 1, 
    code: 'A1',
    type: 'car-crash', 
    label: '2 Cars Crashed',
    description: 'Head-on collision between sedan and SUV',
    position: { x: 160, y: 120 },
    hospitalPath: [
      { x: 160, y: 120 }, { x: 200, y: 120 }, { x: 280, y: 120 }, { x: 320, y: 120 },
      { x: 320, y: 100 }, { x: 320, y: 80 }, { x: 320, y: 60 }, { x: 340, y: 60 }
    ],
    medicines: ['Paracetamol 500mg', 'Morphine IV', 'Tetanus Injection', 'Antiseptic Dressing'],
    schemes: ['Ayushman Bharat - Free treatment up to Rs. 5 lakhs', 'PM-JAY Emergency Fund'],
    fundAmount: 50000
  },
  { 
    id: 2, 
    code: 'A2',
    type: 'motorcycle-tree', 
    label: 'Motorcycle Hit Tree',
    description: 'Rider lost control and crashed into roadside tree',
    position: { x: 80, y: 170 },
    hospitalPath: [
      { x: 80, y: 170 }, { x: 80, y: 200 }, { x: 120, y: 200 }, { x: 160, y: 200 }, { x: 200, y: 200 },
      { x: 200, y: 160 }, { x: 200, y: 120 }, { x: 200, y: 80 }, { x: 200, y: 60 },
      { x: 240, y: 60 }, { x: 280, y: 60 }, { x: 320, y: 60 }, { x: 340, y: 60 }
    ],
    medicines: ['Ibuprofen 400mg', 'Splint for Fracture', 'Head Injury Protocol', 'Saline IV'],
    schemes: ['State Accident Relief Fund', 'Chief Minister Medical Assistance'],
    fundAmount: 30000
  },
  { 
    id: 3, 
    code: 'A3',
    type: 'house-fire', 
    label: 'House on Fire',
    description: 'Residential building fire with trapped occupants',
    position: { x: 130, y: 150 },
    hospitalPath: [
      { x: 130, y: 150 }, { x: 130, y: 200 }, { x: 160, y: 200 }, { x: 200, y: 200 },
      { x: 200, y: 160 }, { x: 200, y: 120 }, { x: 200, y: 80 }, { x: 200, y: 60 },
      { x: 240, y: 60 }, { x: 280, y: 60 }, { x: 320, y: 60 }, { x: 340, y: 60 }
    ],
    medicines: ['Burn Ointment', 'Oxygen Therapy', 'Smoke Inhalation Treatment', 'Pain Management'],
    schemes: ['Fire Victim Relief Scheme', 'National Disaster Response Fund'],
    fundAmount: 35000
  },
  { 
    id: 4, 
    code: 'A4',
    type: 'lorry-pedestrian', 
    label: 'Lorry Hit Pedestrian',
    description: 'Heavy vehicle struck pedestrian crossing road',
    position: { x: 280, y: 120 },
    hospitalPath: [
      { x: 280, y: 120 }, { x: 320, y: 120 }, { x: 320, y: 100 }, { x: 320, y: 80 },
      { x: 320, y: 60 }, { x: 340, y: 60 }
    ],
    medicines: ['Emergency Blood Transfusion', 'Fracture Stabilization', 'Trauma Surgery Prep', 'Antibiotics IV'],
    schemes: ['Motor Vehicle Accident Fund', 'State Health Insurance', 'PM-JAY Coverage'],
    fundAmount: 45000
  }
]

const HOSPITAL_POSITION = { x: 340, y: 60 }

// Get timing based on accident count - reduced for faster processing
function getHoldTime(accidentCount: number): number {
  switch (accidentCount) {
    case 1: return 2
    case 2: return 3
    case 3: return 4
    case 4: return 5
    default: return 3
  }
}

// Interpolate position along path
function getPositionOnPath(path: { x: number; y: number }[], progress: number): { x: number; y: number; angle: number } {
  if (path.length < 2) return { ...path[0], angle: 0 }
  
  const totalSegments = path.length - 1
  const segmentProgress = progress * totalSegments
  const currentSegment = Math.min(Math.floor(segmentProgress), totalSegments - 1)
  const segmentT = segmentProgress - currentSegment
  
  const p1 = path[currentSegment]
  const p2 = path[Math.min(currentSegment + 1, path.length - 1)]
  
  const x = p1.x + (p2.x - p1.x) * segmentT
  const y = p1.y + (p2.y - p1.y) * segmentT
  const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI)
  
  return { x, y, angle }
}

// Realistic Ambulance Component
function RealisticAmbulance({ x, y, angle, id }: { x: number; y: number; angle: number; id: number }) {
  const colors = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b']
  const color = colors[(id - 1) % colors.length]
  
  return (
    <motion.g
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <g transform={`translate(${x}, ${y}) rotate(${angle})`}>
        {/* Shadow */}
        <ellipse cx="0" cy="8" rx="14" ry="3" fill="#000" opacity="0.15" />
        {/* Main body */}
        <rect x="-16" y="-7" width="32" height="14" rx="3" fill="#fff" stroke={color} strokeWidth="1.5" />
        {/* Cabin */}
        <rect x="-16" y="-7" width="10" height="14" rx="3" fill={color} />
        <rect x="-14" y="-5" width="6" height="6" rx="1" fill="#1e3a5f" opacity="0.8" />
        {/* Red cross */}
        <rect x="2" y="-3" width="2" height="6" fill="#ef4444" />
        <rect x="0" y="-1" width="6" height="2" fill="#ef4444" />
        {/* Wheels */}
        <circle cx="-9" cy="7" r="3" fill="#1f2937" />
        <circle cx="9" cy="7" r="3" fill="#1f2937" />
        <circle cx="-9" cy="7" r="1.5" fill="#6b7280" />
        <circle cx="9" cy="7" r="1.5" fill="#6b7280" />
        {/* Siren lights */}
        <motion.rect
          x="-5" y="-10" width="4" height="3" rx="1" fill="#ef4444"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ repeat: Infinity, duration: 0.3 }}
        />
        <motion.rect
          x="1" y="-10" width="4" height="3" rx="1" fill="#3b82f6"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ repeat: Infinity, duration: 0.3 }}
        />
        {/* ID number */}
        <text x="10" y="3" fontSize="5" fill={color} fontWeight="bold">{id}</text>
      </g>
    </motion.g>
  )
}

// Car Crash Scene
function CarCrashScene({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x - 12} cy={y + 8} r="1.5" fill="#555" opacity="0.5" />
      <circle cx={x + 15} cy={y - 5} r="1" fill="#555" opacity="0.5" />
      <g transform={`translate(${x - 15}, ${y - 3}) rotate(25)`}>
        <rect x="-10" y="-4" width="20" height="8" rx="2" fill="#dc2626" />
        <rect x="-8" y="-6" width="6" height="2.5" rx="1" fill="#dc2626" />
        <rect x="2" y="-6" width="5" height="2.5" rx="1" fill="#dc2626" />
        <rect x="-7" y="-5.5" width="5" height="2" rx="0.5" fill="#1e3a5f" opacity="0.8" />
        <rect x="2.5" y="-5.5" width="4" height="2" rx="0.5" fill="#1e3a5f" opacity="0.8" />
        <circle cx="-6" cy="4" r="2" fill="#1f2937" />
        <circle cx="6" cy="4" r="2" fill="#1f2937" />
      </g>
      <g transform={`translate(${x + 12}, ${y + 2}) rotate(-20)`}>
        <rect x="-12" y="-5" width="24" height="10" rx="2" fill="#2563eb" />
        <rect x="-10" y="-8" width="16" height="3.5" rx="1" fill="#2563eb" />
        <rect x="-9" y="-7" width="5" height="2.5" rx="0.5" fill="#1e3a5f" opacity="0.8" />
        <circle cx="-7" cy="5" r="2.5" fill="#1f2937" />
        <circle cx="7" cy="5" r="2.5" fill="#1f2937" />
      </g>
      <motion.ellipse
        cx={x} cy={y - 10} rx="6" ry="4"
        fill="#6b7280" opacity="0.4"
        animate={{ opacity: [0.4, 0.2, 0.4], y: [0, -3, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
      />
      <motion.circle
        cx={x} cy={y - 2} r="2.5"
        fill="#f97316"
        animate={{ opacity: [1, 0.5, 1], scale: [1, 1.3, 1] }}
        transition={{ repeat: Infinity, duration: 0.5 }}
      />
    </g>
  )
}

// Motorcycle Tree Crash Scene
function MotorcycleTreeScene({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x + 12} cy={y - 8} r="10" fill="#16a34a" />
      <rect x={x + 10} y={y - 2} width="4" height="12" fill="#8B4513" />
      <g transform={`translate(${x - 5}, ${y + 5}) rotate(45)`}>
        <ellipse cx="0" cy="0" rx="8" ry="3" fill="#1f2937" />
        <circle cx="-6" cy="2" r="3" fill="#374151" stroke="#1f2937" strokeWidth="1" />
        <circle cx="6" cy="2" r="3" fill="#374151" stroke="#1f2937" strokeWidth="1" />
        <ellipse cx="2" cy="-1" rx="4" ry="1.5" fill="#dc2626" />
      </g>
      <g transform={`translate(${x - 15}, ${y + 8})`}>
        <circle cx="0" cy="0" r="2.5" fill="#fcd34d" />
        <ellipse cx="0" cy="6" rx="2" ry="4" fill="#3b82f6" />
      </g>
    </g>
  )
}

// House Fire Scene
function HouseFireScene({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 15} y={y - 10} width="30" height="25" rx="2" fill="#d4c4b4" stroke="#a89080" strokeWidth="1" />
      <polygon points={`${x - 18},${y - 10} ${x},${y - 25} ${x + 18},${y - 10}`} fill="#8B4513" />
      <rect x={x - 4} y={y + 2} width="8" height="13" fill="#5c4033" />
      <rect x={x - 12} y={y - 5} width="6" height="6" fill="#fbbf24" opacity="0.8" />
      <rect x={x + 6} y={y - 5} width="6" height="6" fill="#fbbf24" opacity="0.8" />
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 0.3 }}>
        <ellipse cx={x - 8} cy={y - 15} rx="4" ry="8" fill="#ef4444" />
        <ellipse cx={x + 5} cy={y - 18} rx="5" ry="10" fill="#f97316" />
        <ellipse cx={x - 2} cy={y - 20} rx="3" ry="6" fill="#fbbf24" />
      </motion.g>
      <motion.g
        animate={{ opacity: [0.6, 0.3, 0.6], y: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 3 }}
      >
        <ellipse cx={x} cy={y - 35} rx="12" ry="8" fill="#6b7280" opacity="0.5" />
      </motion.g>
      <g transform={`translate(${x + 25}, ${y + 10})`}>
        <circle cx="0" cy="0" r="2" fill="#fcd34d" />
        <ellipse cx="0" cy="5" rx="1.5" ry="3" fill="#ef4444" />
      </g>
    </g>
  )
}

// Lorry Pedestrian Scene
function LorryPedestrianScene({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <g transform={`translate(${x - 10}, ${y}) rotate(10)`}>
        <rect x="-18" y="-10" width="14" height="16" rx="2" fill="#059669" />
        <rect x="-16" y="-7" width="8" height="6" rx="1" fill="#1e3a5f" opacity="0.8" />
        <rect x="-4" y="-12" width="28" height="18" rx="2" fill="#065f46" />
        <circle cx="-12" cy="8" r="4" fill="#1f2937" />
        <circle cx="6" cy="8" r="4" fill="#1f2937" />
        <circle cx="18" cy="8" r="4" fill="#1f2937" />
      </g>
      <g transform={`translate(${x - 30}, ${y + 5})`}>
        <circle cx="0" cy="0" r="3" fill="#fcd34d" />
        <ellipse cx="0" cy="7" rx="2.5" ry="5" fill="#6366f1" />
      </g>
      <rect x={x - 38} y={y + 12} width="4" height="5" fill="#f59e0b" rx="0.5" />
      <rect x={x - 42} y={y + 8} width="3" height="4" fill="#ec4899" rx="0.5" />
    </g>
  )
}

// Main Realistic Map Component
export function RealisticMap({ 
  showRoute = false, 
  routeProgress = 0,
  showAmbulance = false,
  ambulanceProgress = 0,
  selectedAccidents = [1],
  ambulanceProgresses = [0]
}: {
  showRoute?: boolean
  routeProgress?: number
  showAmbulance?: boolean
  ambulanceProgress?: number
  selectedAccidents?: number[]
  ambulanceProgresses?: number[]
}) {
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  
  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 2.5))
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.5))
  const handleReset = () => { setZoom(1); setPan({ x: 0, y: 0 }) }
  
  const activeAccidents = ACCIDENTS.filter(a => selectedAccidents.includes(a.id))

  return (
    <div className="relative overflow-hidden rounded-xl bg-[#e8f4e8] h-[400px] w-full">
      <svg 
        className="h-full w-full" 
        viewBox={`${-pan.x} ${-pan.y} ${400 / zoom} ${250 / zoom}`} 
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a8d4f0" />
            <stop offset="100%" stopColor="#7bc4e8" />
          </linearGradient>
          <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="1" dy="1" stdDeviation="1" floodOpacity="0.15"/>
          </filter>
          <filter id="shadowLarge" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="2" stdDeviation="2" floodOpacity="0.2"/>
          </filter>
          <pattern id="roadDash" width="20" height="4" patternUnits="userSpaceOnUse">
            <rect width="10" height="2" y="1" fill="#fff" opacity="0.6"/>
          </pattern>
          <pattern id="grass" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.5" fill="#6ba06b" opacity="0.3"/>
            <circle cx="6" cy="6" r="0.5" fill="#6ba06b" opacity="0.3"/>
          </pattern>
          <radialGradient id="treeGradient" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#4ade80" />
            <stop offset="100%" stopColor="#16a34a" />
          </radialGradient>
        </defs>
        
        {/* Background */}
        <rect width="400" height="250" fill="#c8e6c8" />
        <rect width="400" height="250" fill="url(#grass)" />
        
        {/* Parks */}
        <ellipse cx="50" cy="200" rx="35" ry="25" fill="#90c790" />
        <ellipse cx="360" cy="200" rx="25" ry="20" fill="#90c790" />
        <rect x="300" y="150" width="45" height="35" rx="6" fill="#90c790" />
        
        {/* Water */}
        <path d="M0,25 Q50,45 100,20 Q150,5 200,35 L200,0 L0,0 Z" fill="url(#waterGradient)" opacity="0.7" />
        
        {/* ROADS */}
        <path d="M0,120 L400,120" stroke="#505050" strokeWidth="18" fill="none" />
        <path d="M0,120 L400,120" stroke="url(#roadDash)" strokeWidth="2" fill="none" />
        <path d="M200,0 L200,250" stroke="#505050" strokeWidth="14" fill="none" />
        <path d="M200,0 L200,250" stroke="url(#roadDash)" strokeWidth="2" fill="none" />
        <path d="M80,120 L80,250" stroke="#606060" strokeWidth="10" fill="none" />
        <path d="M320,0 L320,120" stroke="#606060" strokeWidth="10" fill="none" />
        <path d="M0,200 L200,200" stroke="#606060" strokeWidth="10" fill="none" />
        <path d="M200,60 L400,60" stroke="#606060" strokeWidth="10" fill="none" />
        <path d="M130,120 L130,200" stroke="#606060" strokeWidth="8" fill="none" />
        
        {/* Intersections */}
        <circle cx="200" cy="120" r="14" fill="#505050" />
        <circle cx="80" cy="120" r="9" fill="#505050" />
        <circle cx="200" cy="200" r="9" fill="#505050" />
        <circle cx="320" cy="120" r="9" fill="#505050" />
        <circle cx="200" cy="60" r="9" fill="#505050" />
        <circle cx="320" cy="60" r="9" fill="#505050" />
        <circle cx="130" cy="120" r="8" fill="#505050" />
        <circle cx="130" cy="200" r="8" fill="#505050" />
        <circle cx="80" cy="200" r="8" fill="#505050" />
        
        {/* Trees */}
        {[
          { x: 15, y: 90, r: 7 }, { x: 15, y: 150, r: 8 }, { x: 45, y: 230, r: 9 },
          { x: 385, y: 90, r: 7 }, { x: 385, y: 140, r: 6 }, { x: 370, y: 230, r: 8 },
          { x: 250, y: 170, r: 7 }, { x: 310, y: 180, r: 6 }, { x: 175, y: 100, r: 5 },
          { x: 60, y: 160, r: 6 }, { x: 350, y: 150, r: 7 }, { x: 30, y: 70, r: 6 }
        ].map((tree, i) => (
          <g key={`tree-${i}`} filter="url(#shadow)">
            <circle cx={tree.x} cy={tree.y} r={tree.r} fill="url(#treeGradient)" />
            <rect x={tree.x - 1.5} y={tree.y + tree.r - 2} width="3" height={tree.r * 0.7} fill="#8B4513" />
          </g>
        ))}
        
        {/* Buildings - Homes */}
        {[
          { x: 95, y: 140, w: 22, h: 22, color: '#d4c4b4' },
          { x: 95, y: 170, w: 20, h: 18, color: '#c8b8a8' },
          { x: 145, y: 140, w: 18, h: 20, color: '#d0c4b8' },
        ].map((b, i) => (
          <g key={`home-${i}`} filter="url(#shadow)">
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill={b.color} />
            <rect x={b.x + 3} y={b.y + 3} width={4} height={4} fill="#7cb5d4" opacity="0.6" />
            <rect x={b.x + b.w - 7} y={b.y + 3} width={4} height={4} fill="#7cb5d4" opacity="0.6" />
            <rect x={b.x + b.w/2 - 2} y={b.y + b.h - 8} width={4} height={8} fill="#8B4513" />
          </g>
        ))}
        
        {/* Buildings - Shops */}
        {[
          { x: 220, y: 75, w: 35, h: 30, color: '#a8c8d8', label: 'SHOP' },
          { x: 265, y: 80, w: 28, h: 25, color: '#b0a090', label: 'STORE' },
          { x: 95, y: 70, w: 30, h: 35, color: '#b8a89a', label: 'MALL' },
        ].map((b, i) => (
          <g key={`shop-${i}`} filter="url(#shadow)">
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill={b.color} />
            <rect x={b.x + 3} y={b.y + 4} width={6} height={8} fill="#5b9ec4" opacity="0.6" />
            <text x={b.x + b.w/2} y={b.y + b.h - 4} textAnchor="middle" fontSize="5" fill="#666">{b.label}</text>
          </g>
        ))}
        
        {/* Office buildings */}
        {[
          { x: 220, y: 130, w: 32, h: 40, color: '#9cb8c8' },
          { x: 260, y: 138, w: 25, h: 32, color: '#a4bcc8' },
          { x: 350, y: 100, w: 30, h: 28, color: '#b4c4d0' },
          { x: 25, y: 140, w: 25, h: 22, color: '#c8c0b8' },
        ].map((b, i) => (
          <g key={`office-${i}`} filter="url(#shadow)">
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill={b.color} />
            {Array.from({ length: Math.floor(b.h / 10) }).map((_, row) => (
              Array.from({ length: Math.floor(b.w / 8) }).map((_, col) => (
                <rect 
                  key={`win-${row}-${col}`}
                  x={b.x + 3 + col * 8} 
                  y={b.y + 4 + row * 10} 
                  width={5} height={6} 
                  fill="#7cb5d4" opacity="0.5" 
                />
              ))
            ))}
          </g>
        ))}
        
        {/* HOSPITAL */}
        <motion.g 
          initial={{ scale: 0, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
        >
          <rect x={HOSPITAL_POSITION.x - 25} y={HOSPITAL_POSITION.y - 20} width="50" height="40" rx="4" fill="#fff" stroke="#22c55e" strokeWidth="2.5" filter="url(#shadowLarge)" />
          <rect x={HOSPITAL_POSITION.x - 4} y={HOSPITAL_POSITION.y - 14} width="8" height="24" fill="#22c55e" />
          <rect x={HOSPITAL_POSITION.x - 12} y={HOSPITAL_POSITION.y - 6} width="24" height="8" fill="#22c55e" />
          <rect x={HOSPITAL_POSITION.x - 20} y={HOSPITAL_POSITION.y - 14} width="6" height="8" fill="#7cb5d4" opacity="0.6" />
          <rect x={HOSPITAL_POSITION.x + 14} y={HOSPITAL_POSITION.y - 14} width="6" height="8" fill="#7cb5d4" opacity="0.6" />
          <text x={HOSPITAL_POSITION.x} y={HOSPITAL_POSITION.y + 32} textAnchor="middle" fontSize="7" fill="#166534" fontWeight="bold">CITY HOSPITAL</text>
        </motion.g>
        
        {/* ACCIDENT SCENES */}
        {activeAccidents.map((accident) => (
          <motion.g
            key={accident.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, delay: 0.3 }}
          >
            {accident.type === 'car-crash' && <CarCrashScene x={accident.position.x} y={accident.position.y} />}
            {accident.type === 'motorcycle-tree' && <MotorcycleTreeScene x={accident.position.x} y={accident.position.y} />}
            {accident.type === 'house-fire' && <HouseFireScene x={accident.position.x} y={accident.position.y} />}
            {accident.type === 'lorry-pedestrian' && <LorryPedestrianScene x={accident.position.x} y={accident.position.y} />}
            
            {/* Emergency pulse */}
            <circle cx={accident.position.x} cy={accident.position.y} r="20" fill="none" stroke="#ef4444" strokeWidth="2" opacity="0.3">
              <animate attributeName="r" values="15;35;15" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0;0.5" dur="2s" repeatCount="indefinite" />
            </circle>
            
            {/* Accident label */}
            <rect x={accident.position.x - 20} y={accident.position.y + 25} width="40" height="12" rx="2" fill="#ef4444" opacity="0.9" />
            <text x={accident.position.x} y={accident.position.y + 33} textAnchor="middle" fontSize="7" fill="#fff" fontWeight="bold">
              {accident.code}
            </text>
          </motion.g>
        ))}
        
        {/* ROUTES */}
        {showRoute && activeAccidents.map((accident, idx) => {
          const pathD = accident.hospitalPath.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
          return (
            <motion.path
              key={`route-${accident.id}`}
              d={pathD}
              fill="none"
              stroke={['#3b82f6', '#ef4444', '#22c55e', '#f59e0b'][idx % 4]}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="6,4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: routeProgress / 100, opacity: 0.7 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          )
        })}
        
        {/* AMBULANCES */}
        {showAmbulance && activeAccidents.map((accident, idx) => {
          const progress = (ambulanceProgresses[idx] ?? ambulanceProgress) / 100
          const pos = getPositionOnPath(accident.hospitalPath, progress)
          return <RealisticAmbulance key={`amb-${accident.id}`} x={pos.x} y={pos.y} angle={pos.angle} id={accident.id} />
        })}
        
        {/* Scale and compass */}
        <g transform="translate(20, 230)">
          <line x1="0" y1="0" x2="40" y2="0" stroke="#666" strokeWidth="2" />
          <line x1="0" y1="-3" x2="0" y2="3" stroke="#666" strokeWidth="2" />
          <line x1="40" y1="-3" x2="40" y2="3" stroke="#666" strokeWidth="2" />
          <text x="20" y="12" textAnchor="middle" fontSize="7" fill="#666">500m</text>
        </g>
        <g transform="translate(380, 230)">
          <circle cx="0" cy="0" r="9" fill="#fff" stroke="#666" strokeWidth="1" opacity="0.9" />
          <text x="0" y="3" textAnchor="middle" fontSize="7" fill="#ef4444" fontWeight="bold">N</text>
          <path d="M0,-7 L1.5,-3 L0,-5 L-1.5,-3 Z" fill="#ef4444" />
        </g>
      </svg>
      
      {/* Zoom controls */}
      <div className="absolute top-3 left-3 flex flex-col gap-1">
        <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-card/95 backdrop-blur-sm" onClick={handleZoomIn}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-card/95 backdrop-blur-sm" onClick={handleZoomOut}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" className="h-8 w-8 p-0 bg-card/95 backdrop-blur-sm" onClick={handleReset}>
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>
      
      {/* Live indicator */}
      <div className="absolute top-3 left-14 flex items-center gap-1.5 rounded-full bg-card/95 px-2.5 py-1 text-xs shadow-md backdrop-blur-sm">
        <motion.div 
          className="h-2 w-2 rounded-full bg-success"
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />
        <span className="font-medium">Live</span>
        <span className="text-muted-foreground">Zoom: {Math.round(zoom * 100)}%</span>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-3 right-3 flex flex-wrap gap-2 rounded-lg bg-card/95 px-3 py-2 text-xs shadow-md backdrop-blur-sm max-w-[200px]">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded-full bg-destructive" />
          <span className="font-medium">Accidents</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex h-3 w-3 items-center justify-center rounded bg-success text-[8px] font-bold text-success-foreground">+</div>
          <span className="font-medium">Hospital</span>
        </div>
        {showAmbulance && (
          <div className="flex items-center gap-1.5">
            <Ambulance className="h-3 w-3 text-primary" />
            <span className="font-medium">Ambulances</span>
          </div>
        )}
      </div>
    </div>
  )
}

// STEP 1: Accident Detected - Now includes accident selection
export function AccidentDetected() {
  const { accidentLocation, nextStep } = useSimulationStore()
  const { accidentCount, setAccidentCount } = useAccidentContext()
  const [showDetails, setShowDetails] = useState(false)
  const [hasSelected, setHasSelected] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const transitionRef = useRef(false)
  
  const holdTime = getHoldTime(accidentCount)
  
  const handleStart = useCallback(() => {
    setHasSelected(true)
  }, [])
  
  useEffect(() => {
    const detailTimer = setTimeout(() => setShowDetails(true), 500)
    return () => clearTimeout(detailTimer)
  }, [])
  
  // Countdown timer with transition
  useEffect(() => {
    if (!hasSelected) return
    
    let count = 0
    const interval = setInterval(() => {
      count += 1
      setCountdown(count)
      
      if (count >= holdTime && !transitionRef.current) {
        transitionRef.current = true
        clearInterval(interval)
        // Use setTimeout to avoid setState during render
        setTimeout(() => nextStep(), 200)
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [hasSelected, holdTime, nextStep])
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  
  return (
    <StepWrapper className="space-y-4">
      <Card className="border-destructive/50 bg-destructive/5 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ 
                  scale: [1, 1.15, 1],
                  boxShadow: [
                    "0 0 0 0 rgba(239, 68, 68, 0.4)",
                    "0 0 0 15px rgba(239, 68, 68, 0)",
                    "0 0 0 0 rgba(239, 68, 68, 0)"
                  ]
                }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
              >
                <AlertTriangle className="h-7 w-7" />
              </motion.div>
              <div>
                <CardTitle className="text-xl text-destructive">Emergency Detected!</CardTitle>
                <CardDescription>SEN sensors triggered - Select number of accidents</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!hasSelected && (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">Accidents:</span>
                    <Select value={accidentCount.toString()} onValueChange={(v) => setAccidentCount(parseInt(v))}>
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                        <SelectItem value="4">4</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleStart} className="gap-2">
                    <Play className="h-4 w-4" />
                    Start
                  </Button>
                </div>
              )}
              {hasSelected && (
                <Badge variant="destructive" className="animate-pulse">
                  Processing... {holdTime - countdown}s
                </Badge>
              )}
              
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="space-y-4"
              >
                <div className="rounded-lg bg-card p-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-destructive" />
                    <span className="font-medium">{accidentLocation?.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>Detected at {new Date().toLocaleTimeString()}</span>
                  </div>
                </div>
                
                {/* Selected accidents list */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Active Emergencies ({accidentCount}):</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedAccidents.map((acc, idx) => (
                      <motion.div
                        key={acc.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex items-center gap-3 rounded-lg border bg-card p-3"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive text-sm font-bold">
                          {acc.code}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{acc.label}</p>
                          <p className="text-xs text-muted-foreground">{acc.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <Badge variant="destructive" className="animate-pulse">HIGH PRIORITY</Badge>
                  <Badge variant="outline">{accidentCount} Units Required</Badge>
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning/30">
                    <Activity className="mr-1 h-3 w-3" />
                    Active Response
                  </Badge>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 2: LocationMap - Shows map with selected accidents (NO accident selector here)
export function LocationMap() {
  const { accidentLocation, nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const [routeProgress, setRouteProgress] = useState(0)
  const [countdown, setCountdown] = useState(0)
  
  const holdTime = getHoldTime(accidentCount)
  const selectedAccidents = Array.from({ length: accidentCount }, (_, i) => i + 1)
  
  useEffect(() => {
    // Start route animation
    const routeInterval = setInterval(() => {
      setRouteProgress(prev => Math.min(100, prev + 5))
    }, 80)
    
    // Countdown
    const countdownInterval = setInterval(() => {
      setCountdown(prev => prev + 1)
    }, 1000)
    
    return () => {
      clearInterval(routeInterval)
      clearInterval(countdownInterval)
    }
  }, [])
  
  // Proceed after hold time
  useEffect(() => {
    if (routeProgress >= 100 && countdown >= holdTime) {
      nextStep()
    }
  }, [routeProgress, countdown, holdTime, nextStep])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <motion.div 
                className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 2, ease: "easeOut" }}
              >
                <MapPin className="h-7 w-7" />
              </motion.div>
              <div>
                <CardTitle className="text-xl">Accident Scenes Located</CardTitle>
                <CardDescription>
                  GPS coordinates locked - Routes calculated ({Math.max(0, holdTime - countdown)}s)
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="animate-pulse bg-primary/5">
                <motion.span 
                  className="mr-1.5 h-2 w-2 rounded-full bg-primary inline-block"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
                {accidentCount} ACCIDENTS ACTIVE
              </Badge>
              
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <RealisticMap 
            showRoute
            routeProgress={routeProgress}
            selectedAccidents={selectedAccidents}
          />
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {selectedAccidents.map((id) => {
              const acc = ACCIDENTS.find(a => a.id === id)
              return (
                <motion.div 
                  key={id}
                  className="rounded-xl bg-muted/50 p-3 text-center"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: id * 0.1 }}
                >
                  <p className="text-xs font-bold text-destructive">{acc?.code}</p>
                  <p className="text-sm font-semibold">{acc?.label}</p>
                </motion.div>
              )
            })}
          </div>
          
          <motion.div 
            className="grid grid-cols-3 gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Ambulances</p>
              <p className="text-xl font-bold text-primary">{accidentCount}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Avg ETA</p>
              <p className="text-xl font-bold">8 min</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Traffic</p>
              <p className="text-xl font-bold text-success">Clear</p>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
          >
            <Clock className="h-4 w-4" />
            <span>Proceeding to dispatch in {Math.max(0, holdTime - countdown)} seconds...</span>
          </motion.div>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

export function EmergencyDispatch() {
  const { nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const [notifications, setNotifications] = useState<{text: string, icon: string}[]>([])
  
  const holdTime = getHoldTime(accidentCount)
  
  useEffect(() => {
    const items = [
      { text: `${accidentCount} SEN Ambulances dispatched`, icon: 'ambulance' },
      { text: 'Fire services notified', icon: 'fire' },
      { text: 'Traffic Police informed', icon: 'shield' },
      { text: 'City Hospital on standby', icon: 'hospital' }
    ]
    items.forEach((item, index) => {
      setTimeout(() => {
        setNotifications(prev => [...prev, item])
      }, (index + 1) * 700)
    })
    const timer = setTimeout(nextStep, 3000 + holdTime * 300)
    return () => clearTimeout(timer)
  }, [nextStep, accidentCount, holdTime])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex h-14 w-14 items-center justify-center rounded-full bg-warning/10 text-warning"
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1, repeatDelay: 2 }}
            >
              <Bell className="h-7 w-7" />
            </motion.div>
            <div>
              <CardTitle className="text-xl">Emergency Dispatch</CardTitle>
              <CardDescription>Broadcasting alert via SEN network - {accidentCount} accidents</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {notifications.map((notification, index) => (
                <motion.div
                  key={`${notification.text}-${index}`}
                  initial={{ opacity: 0, x: -30, scale: 0.8 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm"
                >
                  <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.1, type: "spring", stiffness: 500 }}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10 text-success"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </motion.div>
                  <div className="flex-1">
                    <span className="font-medium">{notification.text}</span>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <Wifi className="h-3 w-3" />
                      <span>Signal sent</span>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-success/10 text-success">Done</Badge>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 4: Responder Acceptance - Shows separate acceptance for each accident
export function ResponderAcceptance() {
  const { responders, acceptResponder, nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const [acceptedCount, setAcceptedCount] = useState(0)
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  
  useEffect(() => {
    // Auto-accept responders one by one
    selectedAccidents.forEach((acc, idx) => {
      setTimeout(() => {
        if (responders[idx]) {
          acceptResponder(responders[idx].id)
          setAcceptedCount(prev => prev + 1)
        }
      }, (idx + 1) * 1500)
    })
  }, [])
  
  useEffect(() => {
    if (acceptedCount >= accidentCount) {
      const timer = setTimeout(nextStep, 2000)
      return () => clearTimeout(timer)
    }
  }, [acceptedCount, accidentCount, nextStep])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Users className="h-7 w-7" />
            </div>
            <div>
              <CardTitle className="text-xl">Responder Assignment</CardTitle>
              <CardDescription>Assigning {accidentCount} ambulances to {accidentCount} accidents</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {selectedAccidents.map((accident, index) => {
              const responder = responders[index]
              return (
                <motion.div
                  key={accident.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.15, type: "spring", stiffness: 300 }}
                  className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10 text-destructive font-bold">
                      {accident.code}
                    </div>
                    <div>
                      <p className="font-semibold">{accident.label}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          <Ambulance className="mr-1 h-3 w-3" />
                          {responder?.name || 'Assigning...'}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{responder?.distance}</span>
                      </div>
                    </div>
                  </div>
                  {responder?.status === 'available' ? (
                    <Badge variant="secondary">Waiting...</Badge>
                  ) : responder?.status === 'accepted' ? (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <Badge variant="secondary">Accepted</Badge>
                    </motion.div>
                  ) : (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring" }}>
                      <Badge className="bg-success text-success-foreground animate-pulse">On the way</Badge>
                    </motion.div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 5: LiveTracking - NO accident selector, uses context
export function LiveTracking() {
  const { ambulanceProgress, updateAmbulanceProgress, nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const [speed, setSpeed] = useState(45)
  const [ambulanceProgresses, setAmbulanceProgresses] = useState<number[]>([0, 0, 0, 0])
  const [holdTime, setHoldTime] = useState(0)
  const [allComplete, setAllComplete] = useState(false)
  
  const maxHoldTime = getHoldTime(accidentCount)
  const selectedAccidents = Array.from({ length: accidentCount }, (_, i) => i + 1)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setAmbulanceProgresses(prev => {
        const updated = prev.map((p, i) => {
          if (i < accidentCount) {
            // Faster ambulance movement - increased increment from 1.5 to 4.0
            const increment = 4.0 + (i * 0.5) + Math.random() * 1.5
            return Math.min(100, p + increment)
          }
          return p
        })
        
        const complete = updated.slice(0, accidentCount).every(p => p >= 100)
        if (complete && !allComplete) {
          setAllComplete(true)
        }
        
        return updated
      })
      updateAmbulanceProgress(Math.min(100, ambulanceProgress + 5))
      // Higher speed display (60-85 km/h instead of 40-55 km/h)
      setSpeed(60 + Math.floor(Math.random() * 25))
    }, 150)
    
    return () => clearInterval(interval)
  }, [ambulanceProgress, accidentCount, allComplete, updateAmbulanceProgress])
  
  useEffect(() => {
    if (!allComplete) return
    
    const holdInterval = setInterval(() => {
      setHoldTime(prev => prev + 1)
    }, 1000)
    
    return () => clearInterval(holdInterval)
  }, [allComplete])
  
  useEffect(() => {
    if (allComplete && holdTime >= maxHoldTime) {
      nextStep()
    }
  }, [allComplete, holdTime, maxHoldTime, nextStep])
  
  const avgProgress = ambulanceProgresses.slice(0, accidentCount).reduce((a, b) => a + b, 0) / accidentCount
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <motion.div 
                className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"
                animate={{ x: [0, 3, 0] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
              >
                <Navigation className="h-7 w-7" />
              </motion.div>
              <div>
                <CardTitle className="text-xl">Live Tracking</CardTitle>
                <CardDescription>
                  {allComplete 
                    ? `All patients picked up - Holding for ${Math.max(0, maxHoldTime - holdTime)}s`
                    : `${accidentCount} Ambulances en route to emergencies`
                  }
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="animate-pulse bg-primary/5">
                <motion.span 
                  className="mr-1.5 h-2 w-2 rounded-full bg-primary inline-block"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
                LIVE
              </Badge>
              
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <RealisticMap 
            showRoute 
            routeProgress={100} 
            showAmbulance 
            ambulanceProgress={avgProgress}
            ambulanceProgresses={ambulanceProgresses}
            selectedAccidents={selectedAccidents}
          />
          
          {/* Individual ambulance progress */}
          <div className="space-y-3">
            {selectedAccidents.map((id, idx) => {
              const acc = ACCIDENTS.find(a => a.id === id)
              const progress = ambulanceProgresses[idx]
              return (
                <div key={id} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full" style={{ backgroundColor: ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b'][idx % 4] }} />
                      <span className="font-bold">{acc?.code}:</span> {acc?.label}
                    </span>
                    <span className="font-semibold">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )
            })}
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <motion.div 
              className="rounded-xl bg-primary/5 border border-primary/20 p-3 text-center"
              animate={avgProgress >= 100 ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: avgProgress >= 100 ? 3 : 0, duration: 0.3 }}
            >
              <p className="text-xs text-muted-foreground">Avg ETA</p>
              <p className="text-2xl font-bold text-primary">{Math.max(1, Math.ceil(8 * (1 - avgProgress / 100)))} min</p>
            </motion.div>
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Units Active</p>
              <p className="text-2xl font-bold">{accidentCount}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3 text-center">
              <p className="text-xs text-muted-foreground">Avg Speed</p>
              <motion.p 
                className="text-2xl font-bold"
                key={speed}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
              >
                {speed} km/h
              </motion.p>
            </div>
          </div>
          
          {allComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
            >
              <Clock className="h-4 w-4" />
              <span>Proceeding to hospital alert in {Math.max(0, maxHoldTime - holdTime)} seconds...</span>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

export function HospitalAlert() {
  const { selectedHospital, nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const [isReady, setIsReady] = useState(false)
  
  useEffect(() => {
    const readyTimer = setTimeout(() => setIsReady(true), 1000)
    const timer = setTimeout(nextStep, 4000)
    return () => {
      clearTimeout(readyTimer)
      clearTimeout(timer)
    }
  }, [nextStep])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success"
              animate={isReady ? { scale: [1, 1.1, 1] } : {}}
              transition={{ repeat: isReady ? 2 : 0, duration: 0.3 }}
            >
              <Building2 className="h-7 w-7" />
            </motion.div>
            <div>
              <CardTitle className="text-xl">Hospital Alert</CardTitle>
              <CardDescription>Emergency department notified - {accidentCount} patients incoming</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <motion.div
            className="rounded-xl border-2 bg-success/5 p-5"
            initial={{ opacity: 0.5, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1, borderColor: isReady ? "rgb(34 197 94)" : "rgb(34 197 94 / 0.3)" }}
            style={{ borderColor: "rgb(34 197 94 / 0.3)" }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{selectedHospital?.name || 'City Hospital'}</h3>
                <p className="text-sm text-muted-foreground">{selectedHospital?.distance || '4.2 km'} away</p>
              </div>
              <AnimatePresence>
                {isReady && (
                  <motion.div initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400 }}>
                    <Badge className="bg-success text-success-foreground text-sm px-3 py-1">
                      <CheckCircle2 className="mr-1 h-4 w-4" />
                      Ready
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <motion.div className="rounded-xl bg-card p-4 shadow-sm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <p className="text-xs text-muted-foreground">Beds Available</p>
                <p className="text-3xl font-bold text-success">{selectedHospital?.bedsAvailable || 12}</p>
              </motion.div>
              <motion.div className="rounded-xl bg-card p-4 shadow-sm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <p className="text-xs text-muted-foreground">Patients Expected</p>
                <p className="text-3xl font-bold text-primary">{accidentCount}</p>
              </motion.div>
            </div>
          </motion.div>
          <motion.div className="flex items-center gap-3 rounded-xl bg-primary/5 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Phone className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">Emergency team on standby</p>
              <p className="text-sm text-muted-foreground">{accidentCount} trauma units prepared for arrival</p>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 7: TreatmentUpdate - Separate prescriptions for each accident
export function TreatmentUpdate() {
  const { patientStatus, nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  
  useEffect(() => {
    const timer = setTimeout(nextStep, 4500)
    return () => clearTimeout(timer)
  }, [nextStep])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Stethoscope className="h-7 w-7" />
            </div>
            <div>
              <CardTitle className="text-xl">Treatment Update</CardTitle>
              <CardDescription>Medical team treating {accidentCount} patients</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <motion.div 
            className="rounded-xl bg-success/5 border-2 border-success/30 p-4"
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <p className="text-sm text-muted-foreground">Overall Status</p>
            <p className="text-xl font-bold text-success mt-1">{patientStatus || 'Stable - Under observation'}</p>
          </motion.div>
          
          {/* Separate prescriptions for each accident */}
          <div className="space-y-4">
            <p className="text-sm font-semibold">Prescriptions by Accident:</p>
            {selectedAccidents.map((acc, idx) => (
              <motion.div
                key={acc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.2 }}
                className="rounded-xl border bg-card p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive text-sm font-bold">
                    {acc.code}
                  </div>
                  <div>
                    <p className="font-semibold">{acc.label}</p>
                    <p className="text-xs text-muted-foreground">{acc.description}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {acc.medicines.map((medicine, mIdx) => (
                    <motion.div
                      key={medicine}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.2 + mIdx * 0.1 }}
                      className="flex items-center gap-2 text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      <span>{medicine}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 8: NGOFunding - Auto-allocate funds (1 sec per accident)
export function NGOFunding() {
  const { nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  
  const [displayedAmounts, setDisplayedAmounts] = useState<number[]>([0, 0, 0, 0])
  const [currentAllocatingIdx, setCurrentAllocatingIdx] = useState(0)
  const [allocationComplete, setAllocationComplete] = useState(false)
  const transitionRef = useRef(false)
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  
  // Allocate funds for each accident one by one, 1 second per accident
  useEffect(() => {
    console.log("[v0] NGOFunding: currentAllocatingIdx =", currentAllocatingIdx, "accidentCount =", accidentCount)
    if (currentAllocatingIdx >= accidentCount) {
      console.log("[v0] NGOFunding: All accidents processed, setting allocationComplete = true")
      if (!allocationComplete) {
        setAllocationComplete(true)
      }
      return
    }
    
    const acc = ACCIDENTS[currentAllocatingIdx]
    if (!acc) return
    
    const duration = 1000 // 1 second per accident
    const steps = 20
    const increment = acc.fundAmount / steps
    let current = 0
    let intervalCleared = false
    
    const interval = setInterval(() => {
      if (intervalCleared) return
      
      current += increment
      if (current >= acc.fundAmount) {
        intervalCleared = true
        clearInterval(interval)
        setDisplayedAmounts(prev => {
          const updated = [...prev]
          updated[currentAllocatingIdx] = acc.fundAmount
          return updated
        })
        // Move to next accident after brief pause
        setTimeout(() => {
          setCurrentAllocatingIdx(prev => prev + 1)
        }, 150)
      } else {
        setDisplayedAmounts(prev => {
          const updated = [...prev]
          updated[currentAllocatingIdx] = Math.floor(current)
          return updated
        })
      }
    }, duration / steps)
    
    return () => {
      intervalCleared = true
      clearInterval(interval)
    }
  }, [currentAllocatingIdx, accidentCount, allocationComplete])
  
  // Proceed to next step after all allocations complete
  useEffect(() => {
    console.log("[v0] NGOFunding: allocationComplete =", allocationComplete, "transitionRef =", transitionRef.current)
    if (allocationComplete && !transitionRef.current) {
      transitionRef.current = true
      console.log("[v0] NGOFunding: All allocations complete, transitioning to GovernmentSchemes in 1.5 seconds")
      const timer = setTimeout(() => {
        console.log("[v0] NGOFunding: Calling nextStep()")
        nextStep()
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [allocationComplete, nextStep])
  
  const totalFundsAllocated = displayedAmounts.slice(0, accidentCount).reduce((a, b) => a + b, 0)
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Heart className="h-7 w-7" />
            </motion.div>
            <div>
              <CardTitle className="text-xl">NGO Support</CardTitle>
              <CardDescription>Allocating funds for {accidentCount} accidents</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Total Funds Display */}
          <motion.div 
            className="rounded-xl bg-primary/5 border-2 border-primary/30 p-6 text-center"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <p className="text-sm text-muted-foreground mb-2">Total Funds Allocated</p>
            <motion.p className="text-4xl font-bold text-primary">
              Rs. {totalFundsAllocated.toLocaleString()}
            </motion.p>
            <p className="text-xs text-muted-foreground mt-2">via City Care Foundation & Partners</p>
          </motion.div>
          
          {/* Funding by accident */}
          <div className="space-y-3">
            <p className="text-sm font-semibold">Funding by Accident:</p>
            {selectedAccidents.map((acc, idx) => {
              const isAllocating = idx === currentAllocatingIdx
              const isComplete = displayedAmounts[idx] >= acc.fundAmount
              const isPending = idx > currentAllocatingIdx
              
              return (
                <motion.div
                  key={acc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`rounded-xl border p-4 transition-colors ${
                    isComplete ? 'border-success/50 bg-success/5' :
                    isAllocating ? 'border-primary bg-primary/5' :
                    'bg-card'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                        isComplete ? 'bg-success/10 text-success' : 
                        isAllocating ? 'bg-primary/10 text-primary' :
                        'bg-destructive/10 text-destructive'
                      }`}>
                        {isComplete ? <CheckCircle2 className="h-5 w-5" /> : acc.code}
                      </div>
                      <div>
                        <span className="font-medium">{acc.label}</span>
                        <p className="text-xs text-muted-foreground">{acc.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`font-bold text-lg ${isComplete ? 'text-success' : 'text-primary'}`}>
                        Rs. {displayedAmounts[idx].toLocaleString()}
                      </span>
                      {isAllocating && (
                        <p className="text-xs text-primary animate-pulse">Allocating...</p>
                      )}
                      {isComplete && (
                        <p className="text-xs text-success">Complete</p>
                      )}
                      {isPending && (
                        <p className="text-xs text-muted-foreground">Pending</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
          
          {allocationComplete && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-lg bg-success/10 border border-success/30 p-3 text-center"
            >
              <p className="text-sm text-success font-medium">
                All funds allocated! Proceeding to government schemes...
              </p>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 9: GovernmentSchemes - Separate schemes for each accident
export function GovernmentSchemes() {
  const { nextStep } = useSimulationStore()
  const { accidentCount } = useAccidentContext()
  const transitionRef = useRef(false)
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  
  useEffect(() => {
    if (transitionRef.current) return
    transitionRef.current = true
    console.log("[v0] GovernmentSchemes mounted, will transition in 3 seconds")
    const timer = setTimeout(() => {
      console.log("[v0] GovernmentSchemes transitioning to FinalStatus")
      nextStep()
    }, 3000)
    return () => clearTimeout(timer)
  }, [nextStep])
  
  return (
    <StepWrapper className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-3">
            <motion.div 
              className="flex h-14 w-14 items-center justify-center rounded-full bg-warning/10 text-warning"
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, -5, 5, -5, 5, 0] }}
              transition={{ repeat: Infinity, duration: 3, repeatDelay: 1 }}
            >
              <Landmark className="h-7 w-7" />
            </motion.div>
            <div>
              <CardTitle className="text-xl">Government Schemes Applied</CardTitle>
              <CardDescription>Benefits activated for {accidentCount} victims via SEN</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Schemes breakdown by accident */}
          {selectedAccidents.map((acc, idx) => (
            <motion.div
              key={acc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.2 }}
              className="rounded-xl border bg-card p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive text-sm font-bold">
                  {acc.code}
                </div>
                <div>
                  <p className="font-semibold">{acc.label}</p>
                  <p className="text-xs text-muted-foreground">{acc.schemes.length} schemes applied</p>
                </div>
              </div>
              <div className="space-y-2">
                {acc.schemes.map((scheme, sIdx) => (
                  <motion.div
                    key={scheme}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.2 + sIdx * 0.1 }}
                    className="flex items-start gap-3 rounded-lg bg-warning/5 p-3"
                  >
                    <CheckCircle2 className="h-5 w-5 text-warning mt-0.5 shrink-0" />
                    <span className="text-sm">{scheme}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </CardContent>
      </Card>
    </StepWrapper>
  )
}

// STEP 10: FinalStatus - Complete Emergency Response Summary
export function FinalStatus() {
  const { 
    patientStatus, 
    reset, 
    timeline, 
    accidentLocation, 
    responders, 
    selectedHospital, 
    medicines, 
    fundsProvided, 
    governmentSchemes 
  } = useSimulationStore()
  const { accidentCount, setAccidentCount } = useAccidentContext()
  const [expandedSteps, setExpandedSteps] = useState<number[]>([0])
  const [showSummaryGeneration, setShowSummaryGeneration] = useState(false)
  const [showExportMenu, setShowExportMenu] = useState(false)
  
  const selectedAccidents = ACCIDENTS.slice(0, accidentCount)
  const totalFunds = selectedAccidents.reduce((sum, acc) => sum + acc.fundAmount, 0)
  const allMedicines = medicines.length > 0 ? medicines : selectedAccidents.flatMap(a => a.medicines)
  const allSchemes = governmentSchemes.length > 0 ? governmentSchemes : selectedAccidents.flatMap(a => a.schemes)
  
  // Generate comprehensive summary data
  const summaryData: PatientSummaryData = {
    incidentType: selectedAccidents[0]?.label || 'Traffic Accident',
    victimCount: accidentCount,
    location: accidentLocation?.address || 'T. Nagar, Chennai',
    responseTime: '8 min',
    hospitalName: selectedHospital?.name || 'AIIMS Chennai',
    patientStatus: patientStatus?.toLowerCase().includes('critical') ? 'critical' : 
                   patientStatus?.toLowerCase().includes('recovered') ? 'recovered' : 'stable',
    treatments: ['Emergency medical care', 'Stabilization', 'Hospital admission', 'Intensive monitoring'],
    medicines: allMedicines,
    totalEstimatedCost: totalFunds * 2, // Estimated total cost
    ngoSupport: totalFunds,
    governmentSchemes: allSchemes,
    timeline: timeline
  }
  
  const aiSummary = generateAISummary(summaryData)
  
  // Check if all steps are completed
  const isAllStepsCompleted = timeline.length === 10 && timeline.every(t => t.status === 'completed')
  
  const toggleStep = (stepNum: number) => {
    setExpandedSteps(prev => 
      prev.includes(stepNum) 
        ? prev.filter(s => s !== stepNum)
        : [...prev, stepNum]
    )
  }
  
  const handleReturnToSimulation = () => {
    reset()
    setAccidentCount(1)
  }

  const handleDownloadPDF = () => {
    downloadSummaryPDF(summaryData)
    setShowExportMenu(false)
  }

  const handleShareSummary = () => {
    const shareText = sharePatientSummary(summaryData)
    if (navigator.share) {
      navigator.share({
        title: 'Patient Summary Report',
        text: shareText
      })
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(shareText)
    }
    setShowExportMenu(false)
  }
  
  // Aggregated data summary
  const aggregatedData = {
    accidents: selectedAccidents,
    responders: responders.filter(r => r.status !== 'available'),
    hospital: selectedHospital,
    treatments: ['Emergency medical care', 'Stabilization', 'Hospital admission', 'Intensive monitoring'],
    ngoFunding: totalFunds,
    schemes: allSchemes
  }
  
  // Complete response steps with aggregated data
  const responseSteps = [
    { 
      num: 1, 
      title: 'Accident Detected', 
      status: 'completed' as const,
      icon: AlertTriangle,
      color: 'text-destructive',
      bgColor: 'bg-destructive/10',
      data: {
        label: 'Incidents Detected',
        value: `${accidentCount} accident${accidentCount > 1 ? 's' : ''}`,
        details: selectedAccidents.map(a => a.label)
      }
    },
    { 
      num: 2, 
      title: 'Location Mapped', 
      status: 'completed' as const,
      icon: MapPin,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      data: {
        label: 'Location',
        value: accidentLocation?.address || 'Connaught Place, New Delhi',
        details: [`Lat: ${accidentLocation?.lat || 28.6139}`, `Lng: ${accidentLocation?.lng || 77.2090}`]
      }
    },
    { 
      num: 3, 
      title: 'Emergency Dispatch', 
      status: 'completed' as const,
      icon: Bell,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      data: {
        label: 'Dispatch Status',
        value: 'All agencies notified',
        details: ['Police', 'Ambulance', 'NGO Units', 'Hospital']
      }
    },
    { 
      num: 4, 
      title: 'Responder Accepted', 
      status: 'completed' as const,
      icon: Users,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
      data: {
        label: 'Active Responders',
        value: `${responders.filter(r => r.status === 'on-the-way' || r.status === 'accepted').length} responders`,
        details: responders.filter(r => r.status !== 'available').map(r => `${r.name} (${r.type})`)
      }
    },
    { 
      num: 5, 
      title: 'Live Tracking', 
      status: 'completed' as const,
      icon: Navigation,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-500/10',
      data: {
        label: 'Tracking Status',
        value: 'Completed',
        details: ['Real-time GPS tracking', 'ETA monitoring', 'Route optimization']
      }
    },
    { 
      num: 6, 
      title: 'Hospital Alert', 
      status: 'completed' as const,
      icon: Building2,
      color: 'text-teal-500',
      bgColor: 'bg-teal-500/10',
      data: {
        label: 'Hospital',
        value: selectedHospital?.name || 'AIIMS Chennai',
        details: [
          `Distance: ${selectedHospital?.distance || '3.8 km'}`,
          `Beds Available: ${selectedHospital?.bedsAvailable || 15}`,
          `Emergency Ready: ${selectedHospital?.emergencyReady ? 'Yes' : 'No'}`
        ]
      }
    },
    { 
      num: 7, 
      title: 'Treatment', 
      status: 'completed' as const,
      icon: Stethoscope,
      color: 'text-pink-500',
      bgColor: 'bg-pink-500/10',
      data: {
        label: 'Patient Status',
        value: patientStatus || 'Stable - Under observation',
        details: allMedicines.length > 0 ? allMedicines : ['Paracetamol 500mg', 'Crocin IV', 'Tetanus Injection']
      }
    },
    { 
      num: 8, 
      title: 'NGO Support', 
      status: 'completed' as const,
      icon: Heart,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      data: {
        label: 'Funds Provided',
        value: `Rs. ${totalFunds.toLocaleString()}`,
        details: selectedAccidents.map(a => `${a.label}: Rs. ${a.fundAmount.toLocaleString()}`)
      }
    },
    { 
      num: 9, 
      title: 'Schemes', 
      status: 'completed' as const,
      icon: Landmark,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
      data: {
        label: 'Schemes Applied',
        value: `${allSchemes.length} schemes`,
        details: allSchemes
      }
    },
    { 
      num: 10, 
      title: 'Complete', 
      status: 'completed' as const,
      icon: CheckCircle2,
      color: 'text-success',
      bgColor: 'bg-success/10',
      data: {
        label: 'Final Status',
        value: 'Emergency Resolved',
        details: ['All patients treated', 'Funds disbursed', 'Schemes applied']
      }
    },
  ]

  return (
    <StepWrapper className="space-y-6">
      {/* Success Banner with Export Options */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-xl border-2 border-success bg-gradient-to-r from-success/10 via-success/5 to-emerald-500/10 p-6"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-success/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="relative flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <motion.div 
              className="flex h-20 w-20 items-center justify-center rounded-full bg-success text-success-foreground shadow-lg shadow-success/30"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
            >
              <CheckCircle2 className="h-10 w-10" />
            </motion.div>
            <div>
              <motion.h1 
                className="text-2xl md:text-3xl font-bold text-success"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Patient Safety Treated
              </motion.h1>
              <motion.p 
                className="text-muted-foreground mt-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Emergency response completed successfully
              </motion.p>
              {isAllStepsCompleted && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <Badge className="mt-2 bg-success/20 text-success border-success/30">
                    All Steps Completed
                  </Badge>
                </motion.div>
              )}
            </div>
          </div>
          
          {/* Export Options */}
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <FileText className="h-4 w-4" />
              Export
            </Button>
            
            {showExportMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg z-50"
              >
                <div className="p-2 space-y-1">
                  <button
                    onClick={handleDownloadPDF}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm rounded hover:bg-muted transition-colors text-left"
                  >
                    <Download className="h-4 w-4" />
                    Download as PDF
                  </button>
                  <button
                    onClick={handleShareSummary}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm rounded hover:bg-muted transition-colors text-left"
                  >
                    <Share2 className="h-4 w-4" />
                    Share Summary
                  </button>
                  <button
                    onClick={() => setShowSummaryGeneration(true)}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm rounded hover:bg-muted transition-colors text-left"
                  >
                    <FileText className="h-4 w-4" />
                    Generate Report
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </motion.div>

      {/* AI-Generated Summary */}
      <AISummaryParagraph summary={aiSummary} />

      {/* Incident Overview */}
      <SummaryCard 
        title="Incident Overview"
        icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
      >
        <IncidentOverview 
          incidentType={summaryData.incidentType}
          victimCount={summaryData.victimCount}
          location={summaryData.location}
          response_time={summaryData.responseTime}
        />
      </SummaryCard>

      {/* Timeline Section */}
      <SummaryCard 
        title="Response Timeline"
        icon={<Clock className="h-5 w-5 text-primary" />}
      >
        <TimelineComponent timeline={timeline} />
      </SummaryCard>

      {/* Medical Summary */}
      <SummaryCard 
        title="Medical Summary"
        icon={<Stethoscope className="h-5 w-5 text-pink-500" />}
      >
        <MedicalSummary 
          diagnosis={selectedAccidents[0]?.label || 'Emergency Treatment'}
          treatments={aggregatedData.treatments}
          status={summaryData.patientStatus}
          hospitalName={summaryData.hospitalName}
        />
      </SummaryCard>

      {/* Financial Support Summary */}
      <SummaryCard 
        title="Financial Support Summary"
        icon={<Heart className="h-5 w-5 text-red-500" />}
      >
        <FinancialSummary 
          totalCost={summaryData.totalEstimatedCost}
          ngoSupport={summaryData.ngoSupport}
          schemesCovered={allSchemes.length}
          schemes={allSchemes}
        />
      </SummaryCard>

      {/* Complete Response Summary - Accordion (kept for detailed view) */}
      <Card className="border-dashed">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="h-5 w-5 text-primary" />
            Detailed Step-by-Step Report
          </CardTitle>
          <CardDescription>Comprehensive breakdown of all response steps</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {responseSteps.map((step, index) => {
            const isExpanded = expandedSteps.includes(step.num)
            const StepIcon = step.icon
            
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
              >
                <button
                  onClick={() => toggleStep(step.num)}
                  className="w-full text-left"
                >
                  <div className={`flex items-center justify-between rounded-lg border p-3 transition-all hover:bg-muted/50 ${isExpanded ? 'bg-muted/30' : ''}`}>
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full ${step.bgColor} ${step.color} text-sm font-bold`}>
                        {step.num}
                      </div>
                      <div className="flex items-center gap-2">
                        <StepIcon className={`h-4 w-4 ${step.color}`} />
                        <span className="font-medium">{step.title}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-success" />
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </motion.div>
                    </div>
                  </div>
                </button>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="ml-11 mt-2 rounded-lg border bg-card p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">{step.data.label}</span>
                          <span className={`font-semibold ${step.color}`}>{step.data.value}</span>
                        </div>
                        <div className="space-y-1.5">
                          {step.data.details.map((detail, dIdx) => (
                            <div key={dIdx} className="flex items-center gap-2 text-sm">
                              <div className={`h-1.5 w-1.5 rounded-full ${step.bgColor}`} />
                              <span className="text-muted-foreground">{detail}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </CardContent>
      </Card>

      {/* Responders Summary */}
      {aggregatedData.responders.length > 0 && (
        <SummaryCard 
          title="Active Responders"
          icon={<Users className="h-5 w-5 text-purple-500" />}
        >
          <div className="space-y-2">
            {aggregatedData.responders.map((responder) => (
              <motion.div
                key={responder.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between rounded-lg bg-purple-500/5 border border-purple-500/20 p-3"
              >
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">{responder.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <span className="text-sm font-medium">{responder.name}</span>
                    <p className="text-xs text-muted-foreground">{responder.distance}</p>
                  </div>
                </div>
                <StatusBadge status="completed" />
              </motion.div>
            ))}
          </div>
        </SummaryCard>
      )}
      
      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button 
            onClick={handleReturnToSimulation}
            className="w-full gap-2"
            size="lg"
            variant="outline"
          >
            <Home className="h-5 w-5" />
            Return to Simulation
          </Button>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
        >
          <Button 
            onClick={() => window.print()}
            className="w-full gap-2"
            size="lg"
          >
            <FileText className="h-5 w-5" />
            Print Report
          </Button>
        </motion.div>
      </div>
    </StepWrapper>
  )
}
