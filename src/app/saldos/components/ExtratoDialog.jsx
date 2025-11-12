"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, TrendingUp, TrendingDown, Calendar } from "lucide-react";

export default function ExtratoDialog({
  open,
  onOpenChange,
  extratoSaldo,
  bancos,
  pickLogo,
  loadingExtrato,
  extratoCompleto,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl sm:max-w-4xl max-h-[85vh] overflow-y-auto p-4">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-bold flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-lg">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            Extrato Bancário
          </DialogTitle>
          {extratoSaldo && (
            <Card className="border border-primary/20">
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    {pickLogo(bancos.find((b) => b.id === extratoSaldo.banco_id)?.nome) && (
                      <img
                        src={pickLogo(bancos.find((b) => b.id === extratoSaldo.banco_id)?.nome)}
                        alt="banco"
                        width={32}
                        height={32}
                        className="rounded-sm object-contain"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-lg font-bold" style={{ color: bancos.find((b) => b.id === extratoSaldo.banco_id)?.cor }}>
                      {bancos.find((b) => b.id === extratoSaldo.banco_id)?.nome}
                    </p>
                    <p className="text-sm text-muted-foreground">{extratoSaldo.nome_conta}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Saldo Atual</p>
                    <p className="text-xl font-bold text-primary">
                      R$ {extratoSaldo.saldo_atual.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </DialogHeader>

        {loadingExtrato ? (
          <div className="py-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <p className="mt-4 text-muted-foreground">Carregando extrato...</p>
          </div>
        ) : extratoCompleto.length === 0 ? (
          <Card className="mt-6">
            <CardContent className="py-12 text-center">
              <div className="bg-muted/50 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <FileText className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">Nenhuma movimentação encontrada.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2 mt-6">
            {extratoCompleto.map((lanc) => (
              <Card key={lanc.id} className="hover:border-primary/50 transition-colors">
                <CardContent className="p-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex items-center gap-3 sm:w-40">
                      <div className={`p-2 rounded-lg ${lanc.tipo === "entrada" ? "bg-green-500/10" : "bg-red-500/10"}`}>
                        {lanc.tipo === "entrada" ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(lanc.created_at).toLocaleDateString("pt-BR")}
                        </p>
                        <Badge variant={lanc.tipo === "entrada" ? "default" : "destructive"} className="mt-1 text-[10px] px-2 py-0.5">
                          {lanc.tipo === "entrada" ? "Entrada" : "Saída"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{lanc.descricao || "Sem descrição"}</p>
                    </div>
                    <div className="flex gap-4 sm:gap-6">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Valor</p>
                        <p className={`text-base font-bold ${lanc.tipo === "entrada" ? "text-green-600" : "text-red-600"}`}>
                          {lanc.tipo === "entrada" ? "+" : "-"} R$ {lanc.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-center hidden sm:block">
                        <p className="text-xs text-muted-foreground mb-1">Saldo Antes</p>
                        <p className="text-sm font-medium text-muted-foreground">
                          R$ {lanc.saldoAntes.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground mb-1">Saldo Depois</p>
                        <p className="text-base font-bold text-primary">
                          R$ {lanc.saldoDepois.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <DialogFooter className="mt-6 sm:justify-center">
          <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
