import type { InvitationData } from '@domain/invitation/InvitationData';
import { SHEETS_ENDPOINT } from './sheets.endpoint';

/**
 * Datos de respaldo si el Sheet no responde.
 * En producción la web intenta primero leer el Google Sheet del cliente.
 */
export const invitationConfig: InvitationData = {
  id: 'boda-tematica-1',
  couple: { partnerA: 'Ana', partnerB: 'Luis' },
  date: {
    start: '2027-06-12T17:00:00+02:00',
    end: '2027-06-13T02:00:00+02:00',
    timezone: 'Europe/Madrid',
  },
  ceremony: {
    name: 'Parroquia de San José',
    address: 'Calle Mayor 12, Madrid',
    time: '17:00',
    mapsQuery: 'Parroquia de San José, Calle Mayor 12, Madrid',
    notes: 'Te pedimos llegar 20 minutos antes.',
  },
  reception: {
    name: 'Finca Los Olivos',
    address: 'Camino del Olivar s/n, Madrid',
    time: '19:30',
    mapsQuery: 'Finca Los Olivos, Madrid',
  },
  dressCode: {
    title: 'Formal',
    description: 'Traje oscuro para ellos y vestido largo o de cóctel para ellas.',
    colorsToAvoid: ['Blanco', 'Marfil'],
    suggestedPalette: ['#2f3e46', '#84a98c', '#cad2c5', '#b08968'],
  },
  menu: {
    courses: [
      { name: 'Entrante', description: 'Crema de calabaza con aceite de trufa' },
      { name: 'Principal', description: 'Solomillo con reducción de vino tinto y patatas confitadas' },
      { name: 'Postre', description: 'Tarta nupcial de frutos rojos' },
    ],
    allergyNote: 'Si tienes alguna alergia o restricción, indícalo al confirmar tu asistencia.',
  },
  gifts: {
    message: 'Tu presencia es nuestro mejor regalo. Si quieres tener un detalle con nosotros:',
    accounts: [{ bank: 'Banco Ejemplo', holder: 'Ana García y Luis Pérez', number: 'ES00 0000 0000 0000 0000 0000' }],
  },
  schedule: [
    { time: '17:00', title: 'Ceremonia' },
    { time: '18:30', title: 'Cóctel de bienvenida' },
    { time: '20:30', title: 'Banquete' },
    { time: '23:00', title: 'Primer baile y fiesta' },
    { time: '02:00', title: 'Fin de la fiesta' },
  ],
  rsvp: {
    deadline: '2027-05-15T23:59:00+02:00',
    endpoint: SHEETS_ENDPOINT,
    maxCompanions: 10,
    question: '¿Bailas con nosotros?',
    yesLabel: '¡Sí, allí estaré!',
    noLabel: 'No podré ir',
    extraQuestion: 'La canción que no puede faltar',
  },
};
