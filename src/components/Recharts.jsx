"use client"

import { Bar, BarChart, CartesianGrid, Legend, RechartsThemeProvider, ResponsiveContainer, Tooltip, XAxis, YAxis, autoTheme } from "recharts"

export function Recharts({ data = [] }) {
  return (
    <section className="w-full min-w-0 relative">
        <RechartsThemeProvider value={autoTheme}>
        <ResponsiveContainer width="100%" height={550}>
        <BarChart data={data}>
            <CartesianGrid  />
            <XAxis tick={{fontSize : "12px"}} dataKey="name" />
            <YAxis tick={{fontSize : "12px"}} />
            <Tooltip/>
            <Legend wrapperStyle={{ fontSize: '14px', justifyContent: 'center', background: 'transparent'}}/>
            <Bar dataKey="Beneficios" fill="#22c55e" radius={[5, 5, 0, 0]}/>
            <Bar dataKey="Ingresos" fill="#3b82f6" radius={[5, 5, 0, 0]}/>
            <Bar dataKey="Prestamos" fill="#F99910" radius={[5, 5, 0, 0]}/>
            <Bar dataKey="Retiros" fill="#ef4444" radius={[5, 5, 0, 0]}/>
        </BarChart>
        </ResponsiveContainer>
        </RechartsThemeProvider>

    </section>
  )
}
