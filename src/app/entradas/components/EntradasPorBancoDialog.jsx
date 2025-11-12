"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, TrendingUp } from "lucide-react";

export default function EntradasPorBancoDialog({
  open,
  onOpenChange,
  bancoInfo,
  saldosDoBanco = [],
  entradas = [],
  pickLogo,
}) {
  const totalBanco = saldosDoBanco.reduce((acc, s) => acc + Number(s.saldo_atual || 0), 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl sm:max-w-4xl max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              {bancoInfo && pickLogo(bancoInfo) && (
                <img src={pickLogo(bancoInfo)} width={24} height={24} alt={bancoInfo?.nome || "Banco"} className="rounded-sm object-contain" />
              )}
            </div>
            {bancoInfo?.nome || "Banco"}
          </DialogTitle>
          <Card className="border border-primary/20">
            <CardContent className="p-3 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Saldo total no banco</div>
              <div className="text-xl font-bold text-primary">R$ {totalBanco.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</div>
            </CardContent>
          </Card>
        </DialogHeader>

        {entradas.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="py-12 text-center text-muted-foreground">Nenhuma entrada ligada a este banco.</CardContent>
          </Card>
        ) : (
          <div className="space-y-2 mt-6">
            {entradas.map((l) => (
              <Card key={l.id}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-500/10">
                      <TrendingUp className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(l.created_at).toLocaleDateString("pt-BR")}
                      </p>
                      <p className="text-base font-medium truncate">{l.descricao || "Sem descrição"}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge className="text-[10px] px-2 py-0.5">Entrada</Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-green-600">
                        + R$ {Number(l.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <DialogFooter className="mt-6 sm:justify-center">
          <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto">Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
