"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Calendar,
  FileText,
} from "lucide-react";

import SaldoService from "@/services/SaldoService";
import LancamentoService from "@/services/LancamentoService";
import BancoService from "@/services/BancoService";
import useBancos from "@/hooks/useBancos";
import SaldoFormDialog from "./components/SaldoFormDialog";
import ExtratoDialog from "./components/ExtratoDialog";
import SaldoDeleteDialog from "./components/SaldoDeleteDialog";

export default function DashboardSaldo() {
  const [saldos, setSaldos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingSaldo, setEditingSaldo] = useState(null);

  const [selectedBank, setSelectedBank] = useState("");
  const [nomeConta, setNomeConta] = useState("");
  const [saldoInicial, setSaldoInicial] = useState("");

  // Estado para o extrato
  const [showExtrato, setShowExtrato] = useState(false);
  const [extratoSaldo, setExtratoSaldo] = useState(null);
  const [lancamentos, setLancamentos] = useState([]);
  const [loadingExtrato, setLoadingExtrato] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { resolvedTheme } = useTheme();
  const { bancos } = useBancos();

  // 🧩 Buscar saldos do Supabase
  useEffect(() => {
    async function fetchSaldos() {
      try {
        setLoading(true);
        const data = await SaldoService.getAll();
        setSaldos(data || []);
      } catch (err) {
        console.error(err);
        toast.error("Erro ao carregar saldos.");
      } finally {
        setLoading(false);
      }
    }
    fetchSaldos();
  }, []);

  // 💰 Cálculos
  const saldoTotal = saldos.reduce((acc, s) => acc + (s.saldo_atual || 0), 0);
  const mediaSaldo = saldos.length > 0 ? saldoTotal / saldos.length : 0;

  // 🦁 Adicionar ou editar saldo
  const handleSave = async () => {
    if (!nomeConta || !selectedBank || saldoInicial === "") {
      return toast.error("Preencha todos os campos.");
    }

    try {
      const banco = bancos.find((b) => b.id === selectedBank);
      if (!banco) return toast.error("Banco inválido.");

      if (editingSaldo) {
        await SaldoService.update(editingSaldo.id, {
          nome_conta: nomeConta,
          banco_id: banco.id,
          saldo_atual: parseFloat(saldoInicial),
        });
        toast.success("Saldo atualizado com sucesso!");
      } else {
        await SaldoService.create(
          nomeConta,
          banco.id,
          parseFloat(saldoInicial)
        );
        toast.success("Saldo criado com sucesso!");
      }

      setShowDialog(false);
      setEditingSaldo(null);
      setNomeConta("");
      setSelectedBank("");
      setSaldoInicial("");

      const data = await SaldoService.getAll();
      setSaldos(data);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao salvar saldo.");
    }
  };

  // 🗑️ Deletar saldo
  const abrirDialogDelete = (id) => {
    setDeletingId(id);
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    try {
      setDeleting(true);
      await SaldoService.delete(deletingId);
      setSaldos((prev) => prev.filter((s) => s.id !== deletingId));
      toast.success("Conta removida com sucesso!");
      setShowDeleteDialog(false);
      setDeletingId(null);
    } catch (err) {
      toast.error("Erro ao remover saldo.");
    } finally {
      setDeleting(false);
    }
  };

  // ✏️ Editar
  const handleEdit = (saldo) => {
    setEditingSaldo(saldo);
    setNomeConta(saldo.nome_conta);
    setSaldoInicial(saldo.saldo_atual);
    setSelectedBank(saldo.banco_id);
    setShowDialog(true);
  };

  // 📊 Ver Extrato
  const handleVerExtrato = async (saldo) => {
    try {
      setLoadingExtrato(true);
      setExtratoSaldo(saldo);
      setShowExtrato(true);

      // Buscar todos os lançamentos
      const todosLancamentos = await LancamentoService.getAll();

      // Filtrar lançamentos desta conta
      const lancamentosConta = todosLancamentos.filter(
        (l) => l.saldo_id === saldo.id
      );

      // Ordenar por data (mais antigos primeiro para calcular saldo progressivo)
      const ordenados = lancamentosConta.sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at)
      );

      setLancamentos(ordenados);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao carregar extrato.");
    } finally {
      setLoadingExtrato(false);
    }
  };

  // Calcular saldos progressivos
  const calcularExtrato = () => {
    let saldoAtual = extratoSaldo?.saldo_inicial || 0;

    return lancamentos.map((lanc) => {
      const saldoAntes = saldoAtual;

      if (lanc.tipo === "entrada") {
        saldoAtual += lanc.valor;
      } else {
        saldoAtual -= lanc.valor;
      }

      return {
        ...lanc,
        saldoAntes,
        saldoDepois: saldoAtual,
      };
    });
  };

  // 🔗 Pega logo do banco
  const pickLogo = (bankName) => {
    const bank = bancos.find((b) => b.nome === bankName);
    if (!bank) return null;
    if (resolvedTheme === "dark") {
      return bank.logoLight || bank.logoDark || bank.logo;
    } else {
      return bank.logoDark || bank.logoLight || bank.logo;
    }
  };

  const extratoCompleto = showExtrato ? calcularExtrato() : [];

  return (
    <div className="p-4 sm:p-8 flex flex-col gap-6 sm:gap-8">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl sm:text-2xl font-bold">
          💰 Dashboard de Saldos
        </h1>
      </div>

      {/* CARDS DE RESUMO */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Saldo Total</CardTitle>
            <CardDescription>Somatório de todas as contas</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl sm:text-3xl font-bold text-primary">
              R${" "}
              {saldoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contas Cadastradas</CardTitle>
            <CardDescription>Total de contas ativas</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl sm:text-3xl font-bold">{saldos.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Média de Saldo</CardTitle>
            <CardDescription>Saldo médio por conta</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-2xl sm:text-3xl font-bold text-muted-foreground">
              R${" "}
              {mediaSaldo.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Última Atualização</CardTitle>
            <CardDescription>Agora mesmo</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-green-500 font-medium">
              ✓ Em tempo real
            </p>
          </CardContent>
        </Card>
      </div>

      {/* BOTÃO ADICIONAR */}
      <div className="flex justify-end">
        <Button onClick={() => setShowDialog(true)}>Adicionar Conta</Button>
      </div>

      {/* TABELA - Desktop */}
      <Card className="overflow-hidden hidden md:block">
        <CardHeader>
          <CardTitle>Contas Bancárias</CardTitle>
          <CardDescription>Gerencie seus saldos e contas</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Banco</TableHead>
                <TableHead>Conta</TableHead>
                <TableHead>Saldo Atual</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground"
                  >
                    Carregando...
                  </TableCell>
                </TableRow>
              ) : saldos.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="text-center text-muted-foreground"
                  >
                    Nenhum saldo cadastrado.
                  </TableCell>
                </TableRow>
              ) : (
                saldos.map((s) => {
                  const banco = bancos.find((b) => b.id === s.banco_id);
                  return (
                    <TableRow key={s.id}>
                      <TableCell className="flex items-center gap-3">
                        {pickLogo(banco?.nome) && (
                          <img
                            src={pickLogo(banco?.nome)}
                            alt={banco?.nome || "banco"}
                            width={28}
                            height={28}
                            className="rounded-sm object-contain"
                          />
                        )}
                        <span style={{ color: banco?.cor }}>{banco?.nome}</span>
                      </TableCell>
                      <TableCell>{s.nome_conta}</TableCell>
                      <TableCell>
                        <strong className="text-primary">
                          R${" "}
                          {s.saldo_atual.toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </strong>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => handleVerExtrato(s)}
                            >
                              Ver Extrato
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(s)}>
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-500"
                              onClick={() => abrirDialogDelete(s.id)}
                            >
                              Remover
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* CARDS - Mobile */}
      <div className="md:hidden space-y-4">
        {loading ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Carregando...
            </CardContent>
          </Card>
        ) : saldos.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Nenhum saldo cadastrado.
            </CardContent>
          </Card>
        ) : (
          saldos.map((s) => {
            const banco = bancos.find((b) => b.id === s.banco_id);
            return (
              <Card key={s.id}>
                <CardContent className="pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {pickLogo(banco?.nome) && (
                        <img
                          src={pickLogo(banco?.nome)}
                          alt={banco?.nome || "banco"}
                          width={32}
                          height={32}
                          className="rounded-sm object-contain"
                        />
                      )}
                      <div>
                        <p
                          className="font-semibold"
                          style={{ color: banco?.cor }}
                        >
                          {banco?.nome}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {s.nome_conta}
                        </p>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleVerExtrato(s)}>
                          Ver Extrato
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(s)}>
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-500"
                          onClick={() => abrirDialogDelete(s.id)}
                        >
                          Remover
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t">
                    <span className="text-sm text-muted-foreground">
                      Saldo Atual
                    </span>
                    <span className="text-xl font-bold text-primary">
                      R${" "}
                      {s.saldo_atual.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* DIALOG FORM */}
      <SaldoFormDialog
        open={showDialog}
        onOpenChange={(open) => {
          setShowDialog(open);
          if (!open) {
            setEditingSaldo(null);
            setNomeConta("");
            setSaldoInicial("");
          }
        }}
        editingSaldo={editingSaldo}
        nomeConta={nomeConta}
        setNomeConta={setNomeConta}
        selectedBank={selectedBank}
        setSelectedBank={setSelectedBank}
        saldoInicial={saldoInicial}
        setSaldoInicial={setSaldoInicial}
        bancos={bancos}
        pickLogo={pickLogo}
        onSave={handleSave}
      />

      {/* DIALOG EXTRATO */}
      <ExtratoDialog
        open={showExtrato}
        onOpenChange={setShowExtrato}
        extratoSaldo={extratoSaldo}
        bancos={bancos}
        pickLogo={pickLogo}
        loadingExtrato={loadingExtrato}
        extratoCompleto={extratoCompleto}
      />

      {/* DIALOG EXCLUSÃO */}
      <SaldoDeleteDialog
        open={showDeleteDialog}
        onOpenChange={(open) => {
          setShowDeleteDialog(open);
          if (!open) setDeletingId(null);
        }}
        onConfirm={handleConfirmDelete}
        loading={deleting}
      />
    </div>
  );
}
