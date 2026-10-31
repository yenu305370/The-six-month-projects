'use client';
import CarForm from '@/components/CarForm';
import { PageHeader } from '@/components/ui';
export default function NewCar() { return (<div style={{ maxWidth: 800 }}><PageHeader title="Add a car" sub="New listings are reviewed by an admin before they appear publicly." /><CarForm /></div>); }
