"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Building2, Ambulance, Heart, CheckCircle2, User, Phone, Mail, MapPin } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface RegistrationData {
  name: string
  contact: string
  email: string
  address: string
  type?: string
  status: 'active' | 'available'
}

function RegistrationForm({ 
  type, 
  onSubmit,
  icon: Icon,
  fields 
}: { 
  type: string
  onSubmit: (data: RegistrationData) => void
  icon: React.ElementType
  fields?: { name: string; label: string; placeholder: string }[]
}) {
  const [formData, setFormData] = useState<RegistrationData>({
    name: '',
    contact: '',
    email: '',
    address: '',
    type: '',
    status: 'available'
  })
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    onSubmit(formData)
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-success"
        >
          <CheckCircle2 className="h-8 w-8" />
        </motion.div>
        <h3 className="text-lg font-semibold">Welcome to SEN!</h3>
        <p className="mt-1 text-sm text-muted-foreground">{type} has been registered to the Smart Emergency Network</p>
        <div className="mt-4 flex gap-2">
          <Badge className="bg-success text-success-foreground">Active</Badge>
          <Badge variant="outline">Available</Badge>
        </div>
        <Button 
          variant="outline" 
          className="mt-6"
          onClick={() => {
            setSubmitted(false)
            setFormData({ name: '', contact: '', email: '', address: '', type: '', status: 'available' })
          }}
        >
          Register Another
        </Button>
      </motion.div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <FieldGroup>
        <Field>
          <FieldLabel>Organization / Name</FieldLabel>
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder={`Enter ${type.toLowerCase()} name`}
              className="pl-10"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
        </Field>
        
        <Field>
          <FieldLabel>Contact Number</FieldLabel>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Enter contact number"
              className="pl-10"
              type="tel"
              value={formData.contact}
              onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
              required
            />
          </div>
        </Field>
        
        <Field>
          <FieldLabel>Email Address</FieldLabel>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Enter email address"
              className="pl-10"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
        </Field>
        
        <Field>
          <FieldLabel>Address</FieldLabel>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Enter full address"
              className="pl-10"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
            />
          </div>
        </Field>

        {fields?.map((field) => (
          <Field key={field.name}>
            <FieldLabel>{field.label}</FieldLabel>
            <Input 
              placeholder={field.placeholder}
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            />
          </Field>
        ))}

        <Field>
          <FieldLabel>Initial Status</FieldLabel>
          <Select 
            value={formData.status} 
            onValueChange={(value: 'active' | 'available') => setFormData({ ...formData, status: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="available">Available</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>

      <Button type="submit" className="w-full">
        Join SEN as {type}
      </Button>
    </form>
  )
}

export function RegistrationModule() {
  const handleNGOSubmit = (data: RegistrationData) => {
    console.log('NGO registered:', data)
  }

  const handleAmbulanceSubmit = (data: RegistrationData) => {
    console.log('Ambulance registered:', data)
  }

  const handleHospitalSubmit = (data: RegistrationData) => {
    console.log('Hospital registered:', data)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>SEN Registration Portal</CardTitle>
        <CardDescription>Join the Smart Emergency Network - Register NGOs, Ambulances, and Hospitals</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="ngo" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="ngo" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">NGO</span>
            </TabsTrigger>
            <TabsTrigger value="ambulance" className="flex items-center gap-2">
              <Ambulance className="h-4 w-4" />
              <span className="hidden sm:inline">Ambulance</span>
            </TabsTrigger>
            <TabsTrigger value="hospital" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Hospital</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="ngo" className="mt-4">
            <RegistrationForm 
              type="NGO" 
              onSubmit={handleNGOSubmit}
              icon={Heart}
              fields={[{ name: 'focus', label: 'Focus Area', placeholder: 'e.g., Healthcare, Emergency Relief' }]}
            />
          </TabsContent>
          
          <TabsContent value="ambulance" className="mt-4">
            <RegistrationForm 
              type="Ambulance" 
              onSubmit={handleAmbulanceSubmit}
              icon={Ambulance}
              fields={[{ name: 'vehicleNumber', label: 'Vehicle Number', placeholder: 'Enter vehicle registration' }]}
            />
          </TabsContent>
          
          <TabsContent value="hospital" className="mt-4">
            <RegistrationForm 
              type="Hospital" 
              onSubmit={handleHospitalSubmit}
              icon={Building2}
              fields={[{ name: 'beds', label: 'Total Beds', placeholder: 'Number of beds available' }]}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
