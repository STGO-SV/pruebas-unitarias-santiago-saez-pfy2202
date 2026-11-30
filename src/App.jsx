import { Route, Routes } from 'react-router'
import LayoutPrincipal from './layouts/LayoutPrincipal.jsx'
import Destinos from './pages/Destinos.jsx'
import DetalleDestino from './pages/DetalleDestino.jsx'
import Inicio from './pages/Inicio.jsx'
import NoEncontrada from './pages/NoEncontrada.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<LayoutPrincipal />}>
        <Route index element={<Inicio />} />
        <Route path="destinos" element={<Destinos />} />
        <Route path="destinos/:id" element={<DetalleDestino />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}
