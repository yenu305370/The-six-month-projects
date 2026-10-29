'use client';
import { useParams } from 'next/navigation';
import OwnCar from '@/components/OwnCar';
import CarForm from '@/components/CarForm';
import { PageHeader } from '@/components/ui';
export default function EditCar() { const { id } = useParams(); return (<div style={{ maxWidth: 800 }}><OwnCar id={id}>{(car) => (<><PageHeader title={`Edit ${car.make} ${car.model}`} /><CarForm car={car} /></>)}</OwnCar></div>); }
