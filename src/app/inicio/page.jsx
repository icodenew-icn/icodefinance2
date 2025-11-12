"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import AuthService from "@/services/AuthService";
import LancamentoService from "@/services/LancamentoService";
import BancoService from "@/services/BancoService";
import CategoriaService from "@/services/CategoriaService";
import SaldoService from "@/services/SaldoService";
import { toast } from "sonner";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
// Dialogs extraídos para componentes
import LancamentoDialog from "./components/LancamentoDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
// Inputs e selects foram movidos para o componente de Dialog
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@/components/ui/table";

import {
  MoreHorizontal,
  PlusCircle,
  Calendar,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function InicioPage() {
  const [user, setUser] = useState(null);
  const [lancamentos, setLancamentos] = useState([]);
  const [bancos, setBancos] = useState([]);
  const [saldos, setSaldos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [saldoTotal, setSaldoTotal] = useState(0);
  const [entradas, setEntradas] = useState(0);
  const [saidas, setSaidas] = useState(0);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [banco, setBanco] = useState("");
  const [novaCategoria, setNovaCategoria] = useState("");

  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [openCat, setOpenCat] = useState(false);
  const [loading, setLoading] = useState(false);

  // Dialog de exclusão
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { resolvedTheme } = useTheme();

  useEffect(() => {
    async function init() {
      try {
        const currentUser = await AuthService.getUser();
        if (!currentUser) {
          window.location.href = "/login";
          return;
        }
        setUser(currentUser);

        await carregarDados(currentUser.id);
      } catch (err) {
        console.error(err);
        toast.error("Erro ao carregar dados.");
      }
    }

    init();
  }, [resolvedTheme]);

  async function carregarDados(userId) {
    try {
      const [bancosData, categoriasData, lancData, saldosData] =
        await Promise.all([
          BancoService.getAll(resolvedTheme),
          CategoriaService.getAll(),
          LancamentoService.getAll(),
          SaldoService.getAll(),
        ]);

      setBancos(bancosData);
      setCategorias(categoriasData);
      setLancamentos(lancData);
      setSaldos(saldosData);

      calcularTotais(lancData, saldosData);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  function calcularTotais(lancData, saldosData) {
    const entradasTotal = lancData
      .filter((l) => l.tipo === "entrada")
      .reduce((acc, l) => acc + Number(l.valor), 0);
    const saidasTotal = lancData
      .filter((l) => l.tipo === "saida")
      .reduce((acc, l) => acc + Number(l.valor), 0);
    const saldoGeral = saldosData.reduce(
      (acc, s) => acc + (s.saldo_atual || 0),
      0
    );

    setEntradas(entradasTotal);
    setSaidas(saidasTotal);
    setSaldoTotal(saldoGeral);
  }

  async function handleCreateCategoria(nome) {
    try {
      const criada = await CategoriaService.create({
        nome,
        tipo: tipo || "entrada",
      });
      setCategorias((prev) => [...prev, criada]);
      setCategoria(criada.id);
      setNovaCategoria("");
      toast.success(`Categoria "${nome}" criada!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar categoria.");
    }
  }

  function abrirDialogNovo() {
    setEditing(null);
    setDescricao("");
    setValor("");
    setTipo("");
    setCategoria("");
    setBanco("");
    setShowDialog(true);
  }

  function abrirDialogEditar(lancamento) {
    setEditing(lancamento);
    setDescricao(lancamento.descricao);
    setValor(lancamento.valor.toString());
    setTipo(lancamento.tipo);
    setCategoria(lancamento.categoria_id);
    setBanco(lancamento.saldo_id);
    setShowDialog(true);
  }

  async function handleSalvar() {
    if (!descricao || !valor || !tipo || !categoria || !banco) {
      toast.error("Preencha todos os campos!");
      return;
    }

    const valorNumerico = parseFloat(valor);
    if (isNaN(valorNumerico) || valorNumerico <= 0) {
      toast.error("Valor inválido!");
      return;
    }

    setLoading(true);
    try {
      const dados = {
        descricao,
        valor: valorNumerico,
        tipo,
        categoria_id: categoria,
        saldo_id: banco,
      };

      if (editing) {
        // Editar
        await LancamentoService.update(editing.id, dados);
        toast.success("Lançamento atualizado!");
      } else {
        // Criar
        await LancamentoService.create(dados);
        toast.success("Lançamento criado!");
      }

      // Recarregar dados
      await carregarDados(user.id);

      // Fechar dialog e limpar form
      setShowDialog(false);
      setEditing(null);
      setDescricao("");
      setValor("");
      setTipo("");
      setCategoria("");
      setBanco("");
    } catch (err) {
      console.error(err);

      // Tratamento específico para erro de saldo insuficiente
      const errorMessage = err?.message || "";
      if (errorMessage.includes("Saldo insuficiente")) {
        toast.error(errorMessage);
      } else if (errorMessage.includes("insufficient")) {
        toast.error("Saldo insuficiente para realizar esta operação!");
      } else {
        toast.error("Erro ao salvar lançamento.");
      }
    } finally {
      setLoading(false);
    }
  }

  function abrirDialogDeletar(id) {
    setDeletingId(id);
    setShowDeleteDialog(true);
  }

  async function handleConfirmDelete() {
    if (!deletingId) return;
    setDeleting(true);
    try {
      await LancamentoService.delete(deletingId);
      toast.success("Lançamento excluído!");
      await carregarDados(user.id);
      setShowDeleteDialog(false);
      setDeletingId(null);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao excluir lançamento.");
    } finally {
      setDeleting(false);
    }
  }

  const pickLogo = (bank) => {
    if (!bank) return null;
    if (resolvedTheme === "dark")
      return bank.logoLight || bank.logoDark || bank.logo;
    return bank.logoDark || bank.logoLight || bank.logo;
  };

  return (
    <div className="flex flex-col min-h-screen p-8 gap-10">
      <h1 className="text-2xl font-bold">📊 Painel Financeiro</h1>

      {/* CARDS DE RESUMO */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-500">Entradas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-500">
              R${" "}
              {entradas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-red-500">Saídas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-500">
              R$ {saidas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-primary">Saldo Total</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">
              R${" "}
              {saldoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* BOTÃO */}
      <div className="flex justify-end">
        <Button onClick={abrirDialogNovo}>
          <PlusCircle className="mr-2 h-4 w-4" /> Novo Lançamento
        </Button>
      </div>

      {/* TABELA - Desktop */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Lançamentos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Banco</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lancamentos.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-muted-foreground"
                  >
                    Nenhum lançamento encontrado
                  </TableCell>
                </TableRow>
              ) : (
                lancamentos.map((l) => {
                  const saldo = saldos.find((s) => s.id === l.saldo_id);
                  const bancoObj = bancos.find((b) => b.id === saldo?.banco_id);
                  const cat = categorias.find((c) => c.id === l.categoria_id);
                  return (
                    <TableRow key={l.id}>
                      <TableCell>{l.descricao}</TableCell>
                      <TableCell
                        className={
                          l.tipo === "entrada"
                            ? "text-green-500"
                            : "text-red-500"
                        }
                      >
                        {l.tipo}
                      </TableCell>
                      <TableCell>{cat?.nome || "–"}</TableCell>
                      <TableCell className="flex items-center gap-2">
                        {bancoObj && (
                          <img
                            src={pickLogo(bancoObj)}
                            alt={bancoObj.nome}
                            width={22}
                          />
                        )}
                        <span style={{ color: bancoObj?.cor }}>
                          {bancoObj?.nome}
                        </span>
                      </TableCell>
                      <TableCell>
                        R${" "}
                        {Number(l.valor).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={() => abrirDialogEditar(l)}
                            >
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              className="text-red-500"
                              onClick={() => abrirDialogDeletar(l.id)}
                            >
                              Excluir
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
      <div className="md:hidden space-y-3">
        {lancamentos.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Nenhum lançamento encontrado
            </CardContent>
          </Card>
        ) : (
          lancamentos.map((l) => {
            const saldo = saldos.find((s) => s.id === l.saldo_id);
            const bancoObj = bancos.find((b) => b.id === saldo?.banco_id);
            const cat = categorias.find((c) => c.id === l.categoria_id);
            const isEntrada = l.tipo === "entrada";
            return (
              <Card
                key={l.id}
                className="hover:border-primary/50 transition-colors"
              >
                <CardContent className="p-3">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${
                          isEntrada ? "bg-green-500/10" : "bg-red-500/10"
                        }`}
                      >
                        {isEntrada ? (
                          <TrendingUp className="h-4 w-4 text-green-600" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(l.created_at).toLocaleDateString("pt-BR")}
                        </p>
                        <p className="text-base font-medium truncate">
                          {l.descricao || "Sem descrição"}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <Badge
                            variant={isEntrada ? "default" : "destructive"}
                            className="text-[10px] px-2 py-0.5"
                          >
                            {isEntrada ? "Entrada" : "Saída"}
                          </Badge>
                          <span className="text-xs text-muted-foreground truncate">
                            {cat?.nome || "–"}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-base font-bold ${
                            isEntrada ? "text-green-600" : "text-red-600"
                          }`}
                        >
                          {isEntrada ? "+" : "-"} R${" "}
                          {Number(l.valor).toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                        <div className="mt-1 flex items-center gap-2 justify-end">
                          {bancoObj && (
                            <img
                              src={pickLogo(bancoObj)}
                              alt={bancoObj?.nome}
                              width={18}
                              height={18}
                              className="rounded-sm object-contain"
                            />
                          )}
                          <span
                            className="text-xs"
                            style={{ color: bancoObj?.cor }}
                          >
                            {bancoObj?.nome}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => abrirDialogEditar(l)}
                          >
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-500"
                            onClick={() => abrirDialogDeletar(l.id)}
                          >
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* DIALOG */}
      <LancamentoDialog
        open={showDialog}
        onOpenChange={(open) => {
          setShowDialog(open);
          if (!open) setEditing(null);
        }}
        editing={editing}
        descricao={descricao}
        setDescricao={setDescricao}
        valor={valor}
        setValor={setValor}
        tipo={tipo}
        setTipo={setTipo}
        categoria={categoria}
        setCategoria={setCategoria}
        categorias={categorias}
        openCat={openCat}
        setOpenCat={setOpenCat}
        novaCategoria={novaCategoria}
        setNovaCategoria={setNovaCategoria}
        handleCreateCategoria={handleCreateCategoria}
        saldos={saldos}
        bancos={bancos}
        banco={banco}
        setBanco={setBanco}
        loading={loading}
        handleSalvar={handleSalvar}
        pickLogo={pickLogo}
      />

      <ConfirmDeleteDialog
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
