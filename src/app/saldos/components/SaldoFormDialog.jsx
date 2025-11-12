"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SaldoFormDialog({
  open,
  onOpenChange,
  editingSaldo,
  nomeConta,
  setNomeConta,
  selectedBank,
  setSelectedBank,
  saldoInicial,
  setSaldoInicial,
  bancos,
  pickLogo,
  onSave,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-6 sm:p-8">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-center">
            {editingSaldo ? "✏️ Editar Conta" : "🦁 Adicionar Conta"}
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Preencha os campos abaixo para salvar.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nomeConta">Nome da Conta</Label>
            <Input
              id="nomeConta"
              value={nomeConta}
              onChange={(e) => setNomeConta(e.target.value)}
              placeholder="Ex: Conta principal"
            />
          </div>

          <div className="space-y-2">
            <Label>Banco</Label>
            <Select value={selectedBank} onValueChange={setSelectedBank}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o banco" />
              </SelectTrigger>
              <SelectContent>
                {bancos.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    <div className="flex items-center gap-3">
                      {pickLogo(b.nome) && (
                        <img
                          src={pickLogo(b.nome)}
                          alt={b.nome}
                          width={20}
                          height={20}
                          className="rounded-sm object-contain"
                        />
                      )}
                      <span style={{ color: b.cor }}>{b.nome}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Saldo Inicial</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0,00"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
          <Button className="w-full sm:w-auto" onClick={onSave}>
            {editingSaldo ? "Salvar Alterações" : "Criar Conta"}
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => onOpenChange(false)}
          >
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
