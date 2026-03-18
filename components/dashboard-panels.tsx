"use client"

import { motion } from "framer-motion"
import { Activity, Ambulance, Building2, Heart, AlertCircle, CheckCircle2, Clock, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

const stats = [
  { label: 'Active SEN Alerts', value: '3', icon: AlertCircle, color: 'text-destructive', bgColor: 'bg-destructive/10' },
  { label: 'SEN Ambulances', value: '12', icon: Ambulance, color: 'text-primary', bgColor: 'bg-primary/10' },
  { label: 'Network Hospitals', value: '8', icon: Building2, color: 'text-success', bgColor: 'bg-success/10' },
  { label: 'Partner NGOs', value: '15', icon: Heart, color: 'text-warning', bgColor: 'bg-warning/10' },
]

const recentActivities = [
  { type: 'emergency', message: 'SEN Alert: Collision detected at Sector 15', time: '2 min ago', status: 'active' },
  { type: 'dispatch', message: 'SEN Ambulance dispatched to Ring Road', time: '5 min ago', status: 'in-progress' },
  { type: 'complete', message: 'Patient safely delivered to City Hospital', time: '12 min ago', status: 'completed' },
  { type: 'ngo', message: 'City Care NGO provided Rs. 20,000 via SEN', time: '18 min ago', status: 'completed' },
]

export function StatsPanel() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${stat.bgColor}`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  )
}

export function ActivityFeed() {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="h-4 w-4" />
            SEN Network Activity
          </CardTitle>
          <Badge variant="outline" className="text-xs">Live</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentActivities.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                activity.status === 'active' ? 'bg-destructive/10 text-destructive' :
                activity.status === 'in-progress' ? 'bg-warning/10 text-warning' :
                'bg-success/10 text-success'
              }`}>
                {activity.status === 'active' ? <AlertCircle className="h-3 w-3" /> :
                 activity.status === 'in-progress' ? <Clock className="h-3 w-3" /> :
                 <CheckCircle2 className="h-3 w-3" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm truncate">{activity.message}</p>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

const ngoList = [
  { name: 'City Care NGO', status: 'active', funds: '₹2.5L', helped: 45 },
  { name: 'Health First', status: 'active', funds: '₹1.8L', helped: 32 },
  { name: 'Life Support Foundation', status: 'available', funds: '₹3.2L', helped: 67 },
]

export function NGOPanel() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Heart className="h-4 w-4 text-primary" />
            SEN NGO Partners
          </CardTitle>
          <Badge variant="secondary" className="text-xs">{ngoList.length} Active</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {ngoList.map((ngo, index) => (
            <motion.div
              key={ngo.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center justify-between rounded-lg border bg-card p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-xs">
                  {ngo.name.split(' ').map(w => w[0]).join('')}
                </div>
                <div>
                  <p className="text-sm font-medium">{ngo.name}</p>
                  <p className="text-xs text-muted-foreground">{ngo.helped} people helped</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{ngo.funds}</p>
                <Badge variant={ngo.status === 'active' ? 'default' : 'outline'} className="text-xs">
                  {ngo.status}
                </Badge>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

const hospitals = [
  { name: 'AIIMS Chennai', beds: 15, total: 50, status: 'online' },
  { name: 'Apollo Hospital Chennai', beds: 10, total: 35, status: 'online' },
  { name: 'Fortis Malar Chennai', beds: 12, total: 40, status: 'online' },
]

export function HospitalPanel() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Building2 className="h-4 w-4 text-success" />
            SEN Hospital Network
          </CardTitle>
          <Badge className="bg-success text-success-foreground text-xs">{hospitals.length} Online</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {hospitals.map((hospital, index) => (
            <motion.div
              key={hospital.name}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-lg border bg-card p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">{hospital.name}</p>
                <Badge variant="outline" className="text-xs bg-success/10 text-success border-success/20">
                  {hospital.status}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Emergency Beds</span>
                  <span className="font-medium">{hospital.beds}/{hospital.total}</span>
                </div>
                <Progress value={(hospital.beds / hospital.total) * 100} className="h-1.5" />
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function SystemHealth() {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          SEN Network Health
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Response Time</span>
              <span className="font-medium text-success">98%</span>
            </div>
            <Progress value={98} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Network Uptime</span>
              <span className="font-medium text-success">99.9%</span>
            </div>
            <Progress value={99.9} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-muted-foreground">Coverage Area</span>
              <span className="font-medium">85%</span>
            </div>
            <Progress value={85} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
