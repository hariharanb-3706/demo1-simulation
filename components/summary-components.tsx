"use client"

import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Clock, AlertCircle, CheckCircle } from "lucide-react"

// Status Badge Component
export function StatusBadge({ 
  status, 
  variant = 'default' 
}: { 
  status: 'stable' | 'critical' | 'recovered' | 'completed' | 'pending' 
  variant?: 'default' | 'outline'
}) {
  const statusConfig: Record<typeof status, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    stable: { 
      label: 'Stable', 
      color: 'text-blue-600', 
      bgColor: 'bg-blue-100 border-blue-300',
      icon: <CheckCircle2 className="h-4 w-4" />
    },
    critical: { 
      label: 'Critical', 
      color: 'text-red-600', 
      bgColor: 'bg-red-100 border-red-300',
      icon: <AlertCircle className="h-4 w-4" />
    },
    recovered: { 
      label: 'Recovered', 
      color: 'text-green-600', 
      bgColor: 'bg-green-100 border-green-300',
      icon: <CheckCircle className="h-4 w-4" />
    },
    completed: {
      label: 'Completed',
      color: 'text-success',
      bgColor: 'bg-success/10 border-success/30',
      icon: <CheckCircle2 className="h-4 w-4" />
    },
    pending: {
      label: 'Pending',
      color: 'text-amber-600',
      bgColor: 'bg-amber-100 border-amber-300',
      icon: <Clock className="h-4 w-4" />
    }
  }

  const config = statusConfig[status]

  return (
    <Badge className={`${config.bgColor} ${config.color} flex items-center gap-1 px-3 py-1 border`}>
      {config.icon}
      {config.label}
    </Badge>
  )
}

// Summary Card Component
export function SummaryCard({ 
  title, 
  icon: Icon, 
  children,
  className = ''
}: { 
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={className}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            {Icon}
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {children}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Timeline Component
export function TimelineComponent({ 
  timeline 
}: { 
  timeline: { step: string; time: string; status: 'completed' | 'active' | 'pending' }[] 
}) {
  return (
    <div className="space-y-4">
      {timeline.map((entry, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="flex gap-4"
        >
          {/* Timeline dot */}
          <div className="flex flex-col items-center gap-2">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 + 0.2 }}
              className={`h-3 w-3 rounded-full ${
                entry.status === 'completed'
                  ? 'bg-success ring-2 ring-success/30'
                  : entry.status === 'active'
                  ? 'bg-primary ring-2 ring-primary/30'
                  : 'bg-muted'
              }`}
            />
            {index < timeline.length - 1 && (
              <div className={`h-10 w-0.5 ${
                entry.status === 'completed' ? 'bg-success/20' : 'bg-muted'
              }`} />
            )}
          </div>
          
          {/* Timeline content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.1 + 0.15 }}
            className="flex-1 pt-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm md:text-base">{entry.step}</span>
              <span className={`text-xs md:text-sm ${
                entry.status === 'completed' 
                  ? 'text-success font-medium' 
                  : entry.status === 'active' 
                  ? 'text-primary font-medium' 
                  : 'text-muted-foreground'
              }`}>
                {entry.time}
              </span>
            </div>
            {entry.status === 'active' && (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-xs text-primary mt-1"
              >
                In Progress...
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      ))}
    </div>
  )
}

// Incident Overview Component
export function IncidentOverview({ 
  incidentType, 
  victimCount, 
  location,
  response_time = '8 min'
}: { 
  incidentType: string
  victimCount: number
  location: string
  response_time?: string
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[
        { label: 'Incident Type', value: incidentType },
        { label: 'Victims', value: victimCount.toString() },
        { label: 'Location', value: location },
        { label: 'Response Time', value: response_time },
      ].map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          className="rounded-lg border bg-card p-3"
        >
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="text-sm md:text-base font-semibold mt-1 truncate">{item.value}</p>
        </motion.div>
      ))}
    </div>
  )
}

// Medical Summary Component
export function MedicalSummary({ 
  diagnosis, 
  treatments, 
  status,
  hospitalName
}: { 
  diagnosis: string
  treatments: string[]
  status: 'stable' | 'critical' | 'recovered'
  hospitalName: string
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Hospital</p>
          <p className="font-semibold text-lg">{hospitalName}</p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <p className="text-sm text-muted-foreground mb-2">Patient Status</p>
          <StatusBadge status={status} />
        </div>
      </div>
      
      <div className="rounded-lg border bg-card p-4">
        <p className="text-sm text-muted-foreground mb-3">Treatments Provided</p>
        <div className="space-y-2">
          {treatments.map((treatment, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-center gap-2 text-sm"
            >
              <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
              <span>{treatment}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Financial Support Summary Component
export function FinancialSummary({ 
  totalCost, 
  ngoSupport, 
  schemesCovered,
  schemes
}: { 
  totalCost: number
  ngoSupport: number
  schemesCovered: number
  schemes: string[]
}) {
  const patientOut = Math.max(0, totalCost - ngoSupport)

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { label: 'Estimated Total Cost', value: `₹${totalCost.toLocaleString()}`, color: 'text-muted-foreground' },
          { label: 'NGO Support', value: `₹${ngoSupport.toLocaleString()}`, color: 'text-success' },
          { label: 'Patient Out of Pocket', value: `₹${patientOut.toLocaleString()}`, color: 'text-amber-600' },
        ].map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="rounded-lg border bg-card p-3"
          >
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className={`text-base md:text-lg font-bold mt-1 ${item.color}`}>{item.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-lg border bg-card p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold">Coverage Progress</p>
          <span className="text-sm text-muted-foreground">{Math.round((ngoSupport / totalCost) * 100)}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.round((ngoSupport / totalCost) * 100)}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="h-full bg-gradient-to-r from-success to-success/70"
          />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <p className="text-sm font-semibold mb-3">Government Schemes Applied ({schemesCovered})</p>
        <div className="space-y-2">
          {schemes.map((scheme, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="flex items-start gap-2 text-xs md:text-sm"
            >
              <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
              <span>{scheme}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

// AI Summary Paragraph Component
export function AISummaryParagraph({ 
  summary 
}: { 
  summary: string 
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-4 md:p-6"
    >
      <div className="flex gap-3 items-start">
        <div className="h-2 w-2 rounded-full bg-blue-500 mt-2" />
        <p className="text-sm md:text-base text-slate-700 leading-relaxed italic">
          {summary}
        </p>
      </div>
    </motion.div>
  )
}
