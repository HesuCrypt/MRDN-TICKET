import React, { useState } from 'react';
import { X, Printer, Plus, Trash2 } from 'lucide-react';

interface InvoiceItem {
  id: string;
  description: string;
  price: number;
  quantity: number; // Represents Days or Qty
}

export const InvoiceGenerator: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [type, setType] = useState<'SERVICE' | 'EXPENSE'>('SERVICE');
  
  // Invoice Data State
  const [invoiceNo, setInvoiceNo] = useState('MA-INV-001');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  const [issuedTo, setIssuedTo] = useState({
    name: 'Jonathan Connelly',
    company: 'Meridian Website',
    details: ''
  });
  
  const [payTo, setPayTo] = useState({
    name: 'Louisse Dominique Bertillo',
    bank: 'GoTyme Bank',
    account: '018197752612'
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    { id: '1', description: 'Website development', price: 3500, quantity: 2 },
  ]);

  const addItem = () => {
    // Safe ID generation
    const newId = typeof crypto !== 'undefined' && crypto.randomUUID 
      ? crypto.randomUUID() 
      : `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
    setItems([...items, { id: newId, description: '', price: 0, quantity: 1 }]);
  };

  const removeItem = (id: string) => {
    setItems(prevItems => prevItems.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setItems(items.map(i => {
      if (i.id === id) {
        return { ...i, [field]: value };
      }
      return i;
    }));
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const handlePrint = () => {
    window.print();
  };

  const formatCurrency = (amount: number) => {
    return `₱ ${amount.toLocaleString()}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-neutral-100 overflow-auto flex flex-col items-center">
      {/* Top Bar - Controls (Hidden on Print) */}
      <div className="w-full bg-white text-black p-4 flex justify-between items-center sticky top-0 z-10 no-print border-b-2 border-black">
        <div className="flex items-center gap-4">
          <h2 className="font-bold text-lg tracking-tight">INVOICE GENERATOR</h2>
          <div className="flex border-2 border-black rounded p-0.5 gap-1">
            <button 
              onClick={() => setType('SERVICE')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors ${type === 'SERVICE' ? 'bg-black text-white' : 'bg-transparent text-neutral-500 hover:text-black'}`}
            >
              SERVICES
            </button>
            <button 
              onClick={() => setType('EXPENSE')}
              className={`px-3 py-1 text-xs font-bold rounded transition-colors ${type === 'EXPENSE' ? 'bg-black text-white' : 'bg-transparent text-neutral-500 hover:text-black'}`}
            >
              EXPENSES
            </button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-black text-white font-bold text-sm hover:bg-neutral-800 transition-colors border-2 border-transparent">
            <Printer size={16} />
            PRINT / PDF
          </button>
          <button onClick={onClose} className="p-2 hover:bg-neutral-100 rounded-full transition-colors text-black">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Invoice Paper Preview */}
      <div className="print-content w-full max-w-[210mm] min-h-[297mm] bg-white p-[10mm] md:p-[20mm] my-8 shadow-2xl text-black relative">
        
        {/* Header */}
        <div className="flex flex-col mb-16">
          <div className="w-full border-b border-black mb-8 relative">
            <h1 className="text-5xl md:text-6xl font-normal tracking-[0.2em] absolute -bottom-4 right-0 bg-white pl-4 text-neutral-800">
              INVOICE
            </h1>
          </div>
        </div>

        {/* Info Grid */}
        <div className="flex justify-between items-start mb-16">
          <div className="w-1/2 pr-8">
            <div className="mb-8">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 no-print">Issued To (Editable)</label>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-neutral-500">ISSUED TO:</h3>
              <input 
                value={issuedTo.name}
                onChange={e => setIssuedTo({...issuedTo, name: e.target.value})}
                className="block w-full text-lg font-medium mb-1 focus:bg-neutral-50 bg-transparent outline-none placeholder:text-neutral-300 text-black"
                placeholder="Client Name"
              />
              <input 
                value={issuedTo.company}
                onChange={e => setIssuedTo({...issuedTo, company: e.target.value})}
                className="block w-full text-neutral-600 focus:bg-neutral-50 bg-transparent outline-none placeholder:text-neutral-300"
                placeholder="Company Name"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500 mb-1 no-print">Pay To (Editable)</label>
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4 text-neutral-500">PAY TO:</h3>
              <input 
                value={payTo.name}
                onChange={e => setPayTo({...payTo, name: e.target.value})}
                className="block w-full text-neutral-800 mb-1 focus:bg-neutral-50 bg-transparent outline-none"
              />
              <input 
                value={payTo.bank}
                onChange={e => setPayTo({...payTo, bank: e.target.value})}
                className="block w-full text-neutral-600 mb-1 focus:bg-neutral-50 bg-transparent outline-none"
              />
              <input 
                value={payTo.account}
                onChange={e => setPayTo({...payTo, account: e.target.value})}
                className="block w-full text-neutral-600 focus:bg-neutral-50 bg-transparent outline-none"
              />
            </div>
          </div>

          <div className="w-1/2 pl-8 text-right flex flex-col items-end">
             <div className="mb-2 w-full flex justify-end items-center gap-4">
               <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">INVOICE NO:</span>
               <input 
                 value={invoiceNo}
                 onChange={e => setInvoiceNo(e.target.value)}
                 className="text-right font-bold w-40 focus:bg-neutral-50 bg-transparent outline-none text-black"
               />
             </div>
             <div className="mb-2 w-full flex justify-end items-center gap-4">
               <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">DATE:</span>
               <input 
                 type="text" 
                 value={date}
                 onChange={e => setDate(e.target.value)}
                 className="text-right w-40 focus:bg-neutral-50 bg-transparent outline-none text-black"
                 placeholder="YYYY-MM-DD"
               />
             </div>
             <div className="mb-2 w-full flex justify-end items-center gap-4">
               <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">DUE DATE:</span>
               <input 
                 type="text"
                 value={dueDate}
                 onChange={e => setDueDate(e.target.value)}
                 className="text-right w-40 focus:bg-neutral-50 bg-transparent outline-none text-black"
                 placeholder="YYYY-MM-DD"
               />
             </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-12">
          <div className="flex border-b-2 border-black pb-4 mb-4">
            <div className="w-1/2 text-xs font-bold uppercase tracking-widest text-neutral-600">DESCRIPTION</div>
            <div className="w-1/6 text-right text-xs font-bold uppercase tracking-widest text-neutral-600">
              {type === 'SERVICE' ? 'PRICE' : 'UNIT PRICE'}
            </div>
            <div className="w-1/6 text-center text-xs font-bold uppercase tracking-widest text-neutral-600">
              {type === 'SERVICE' ? 'DAYS' : 'QTY'}
            </div>
            <div className="w-1/6 text-right text-xs font-bold uppercase tracking-widest text-neutral-600">TOTAL</div>
            <div className="w-8 no-print shrink-0"></div>
          </div>

          <div className="flex flex-col gap-4">
            {items.map((item) => (
              <div key={item.id} className="flex items-center group">
                <div className="w-1/2 pr-4">
                  <input 
                    value={item.description}
                    onChange={e => updateItem(item.id, 'description', e.target.value)}
                    className="w-full focus:bg-neutral-50 bg-transparent outline-none py-1 text-black"
                    placeholder="Item description..."
                  />
                </div>
                <div className="w-1/6 text-right">
                  <input 
                    type="number"
                    value={item.price}
                    onChange={e => updateItem(item.id, 'price', parseFloat(e.target.value) || 0)}
                    className="w-full text-right focus:bg-neutral-50 bg-transparent outline-none py-1 text-black"
                  />
                </div>
                <div className="w-1/6 text-center">
                   <input 
                    type="number"
                    value={item.quantity}
                    onChange={e => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                    className="w-full text-center focus:bg-neutral-50 bg-transparent outline-none py-1 text-black"
                  />
                </div>
                <div className="w-1/6 text-right font-medium text-black">
                  {formatCurrency(item.price * item.quantity)}
                </div>
                <div className="w-8 pl-2 flex justify-center no-print shrink-0">
                  <button 
                    type="button"
                    onClick={() => removeItem(item.id)} 
                    className="text-neutral-300 hover:text-red-600 transition-colors p-1"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <button onClick={addItem} className="mt-6 flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-black transition-colors no-print">
            <Plus size={14} />
            ADD ITEM
          </button>
        </div>

        {/* Footer Totals */}
        <div className="border-t border-neutral-200 pt-8 flex justify-end">
          <div className="w-1/2 md:w-1/3">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-neutral-600">SUBTOTAL</span>
              <span className="font-bold text-lg text-black">{formatCurrency(calculateSubtotal())}</span>
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-black">
              <span className="text-sm font-bold uppercase tracking-widest text-neutral-800">TOTAL</span>
              <span className="font-black text-xl text-black">{formatCurrency(calculateSubtotal())}</span>
            </div>
          </div>
        </div>

      </div>
      
      {/* Footer Note (for screen only) */}
      <div className="pb-8 text-neutral-400 text-xs no-print">
        Edit fields directly on the page. Click Print/PDF to save.
      </div>
    </div>
  );
};