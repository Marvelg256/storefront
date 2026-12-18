'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CreateBusinessModal } from './create-business-modal';
export function TopBarCreateButton() { const [open, setOpen] = useState(false); return <><button onClick={() => setOpen(true)} className="hidden sm:flex items-center gap-2 bg-black text-white px-3 py-1.5 rounded-md text-sm font-medium hover:bg-gray-800 transition-colors"><Plus className="w-4 h-4" />Create Business</button><CreateBusinessModal isOpen={open} onClose={() => setOpen(false)} /></>; }
