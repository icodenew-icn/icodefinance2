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
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, PlusCircle, Calendar, TrendingUp } from "lucide-react";

import EntradaDialog from "./components/EntradaDialog";
import ConfirmDeleteDialog from "./components/ConfirmDeleteDialog";
import EntradasPorBancoDialog from "./components/EntradasPorBancoDialog";

export default function EntradasPage() {
  const [user, setUser] = useState(null);
  const [lancamentos, setLancamentos] = useState([]);
  const [bancos, setBancos] = useState([]);
  const [saldos, setSaldos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [banco, setBanco] = useState("");
  const [novaCategoria, setNovaCategoria] = useState("");

  const [showDialog, setShowDialog] = useState(false);
  const [editing, setEditing] = useState(null);
  const [openCat, setOpenCat] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Dialog de entradas por banco
  const [showBancoDialog, setShowBancoDialog] = useState(false);
  const [bancoDialogInfo, setBancoDialogInfo] = useState(null);
  const [bancoDialogEntradas, setBancoDialogEntradas] = useState([]);
  const [bancoDialogSaldos, setBancoDialogSaldos] = useState([]);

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
        await carregarDados();
      } catch (err) {
        console.error(err);
        toast.error("Erro ao carregar dados.");
      }
    }
    init();
  }, [resolvedTheme]);

  async function carregarDados() {
    try {
      const [bancosData, categoriasData, lancData, saldosData] =
        await Promise.all([
          BancoService.getAll(resolvedTheme),
          CategoriaService.getAll(),
          LancamentoService.getAll(),
          SaldoService.getAll(),
        ]);

      setBancos(bancosData);
      setCategorias(categoriasData.filter((c) => c.tipo !== "saida"));
      // Apenas entradas
      setLancamentos(lancData.filter((l) => l.tipo === "entrada"));
      setSaldos(saldosData);
    } catch (err) {
      console.error(err);
      throw err;
    }
  }

  const totalEntradas = lancamentos.reduce(
    (acc, l) => acc + Number(l.valor || 0),
    0
  );

  const totalPorBanco = (bancoId) =>
    saldos
      .filter((s) => s.banco_id === bancoId)
      .reduce((acc, s) => acc + Number(s.saldo_atual || 0), 0);

  function abrirDialogBanco(bancoObj) {
    const saldosDoBanco = saldos.filter((s) => s.banco_id === bancoObj.id);
    const entradasDoBanco = lancamentos.filter((l) =>
      saldosDoBanco.some((s) => s.id === l.saldo_id)
    );
    setBancoDialogInfo(bancoObj);
    setBancoDialogSaldos(saldosDoBanco);
    setBancoDialogEntradas(entradasDoBanco);
    setShowBancoDialog(true);
  }

  function abrirDialogNovo() {
    setEditing(null);
    setDescricao("");
    setValor("");
    setCategoria("");
    setBanco("");
    setShowDialog(true);
  }

  function abrirDialogEditar(l) {
    setEditing(l);
    setDescricao(l.descricao || "");
    setValor(String(l.valor || ""));
    setCategoria(l.categoria_id || "");
    setBanco(l.saldo_id || "");
    setShowDialog(true);
  }

  async function handleSalvar() {
    if (!descricao || !valor || !categoria || !banco) {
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
        tipo: "entrada",
        categoria_id: categoria,
        saldo_id: banco,
      };
      if (editing) {
        await LancamentoService.update(editing.id, dados);
        toast.success("Entrada atualizada!");
      } else {
        await LancamentoService.create(dados);
        toast.success("Entrada criada!");
      }
      await carregarDados();
      setShowDialog(false);
      setEditing(null);
      setDescricao("");
      setValor("");
      setCategoria("");
      setBanco("");
    } catch (err) {
      console.error(err);
      toast.error("Erro ao salvar entrada.");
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
      toast.success("Entrada excluída!");
      await carregarDados();
      setShowDeleteDialog(false);
      setDeletingId(null);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao excluir entrada.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleCreateCategoria(nome) {
    try {
      const criada = await CategoriaService.create({ nome, tipo: "entrada" });
      setCategorias((prev) => [...prev, criada]);
      setCategoria(criada.id);
      setNovaCategoria("");
      toast.success(`Categoria "${nome}" criada!`);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao criar categoria.");
    }
  }

  const { resolvedTheme: theme } = useTheme();
  const pickLogo = (bank) => {
    if (!bank) return null;
    if (Array.isArray(bancos)) {
      // bank pode ser objeto do BancoService
      const b = bank.id
        ? bank
        : bancos.find((x) => x.id === bank?.banco_id) || bank;
      if (!b) return null;
      if (theme === "dark") return b.logoLight || b.logoDark || b.logo;
      return b.logoDark || b.logoLight || b.logo;
    }
    return null;
  };

  return (
    <div className="flex flex-col min-h-screen p-8 gap-10">
      <h1 className="text-2xl font-bold">📈 Entradas</h1>

      {/* Cards resumo */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-500">Total de Entradas</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-500">
              R${" "}
              {totalEntradas.toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Cards por Banco */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {bancos
          .filter((b) => saldos.some((s) => s.banco_id === b.id))
          .map((b) => (
            <Card
              key={b.id}
              className="cursor-pointer hover:border-primary/50"
              onClick={() => abrirDialogBanco(b)}
            >
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {pickLogo(b) && (
                    <img
                      src={pickLogo(b)}
                      alt={b.nome}
                      width={28}
                      height={28}
                      className="rounded-sm object-contain"
                    />
                  )}
                  <div>
                    <p className="font-semibold" style={{ color: b.cor }}>
                      {b.nome}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Entradas e saldos
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Saldo</p>
                  <p className="text-lg font-bold text-primary">
                    R${" "}
                    {totalPorBanco(b.id).toLocaleString("pt-BR", {
                      minimumFractionDigits: 2,
                    })}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* Botão novo */}
      <div className="flex justify-end">
        <Button onClick={abrirDialogNovo}>
          <PlusCircle className="mr-2 h-4 w-4" /> Nova Entrada
        </Button>
      </div>

      {/* Tabela - Desktop */}
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Entradas</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Descrição</TableHead>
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
                    colSpan={5}
                    className="text-center text-muted-foreground"
                  >
                    Nenhuma entrada encontrada
                  </TableCell>
                </TableRow>
              ) : (
                lancamentos.map((l) => {
                  const saldo = saldos.find((s) => s.id === l.saldo_id);
                  const bancoObj = bancos.find((b) => b.id === saldo?.banco_id);
                  const cat = categorias.find((c) => c.id === l.categoria_id);
                  return (
                    <TableRow key={l.id}>
                      <TableCell>
                        {new Date(l.created_at).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell>{l.descricao}</TableCell>
                      <TableCell>{cat?.nome || "–"}</TableCell>
                      <TableCell className="flex items-center gap-2">
                        {bancoObj && pickLogo(bancoObj) && (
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

      {/* Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {lancamentos.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              Nenhuma entrada encontrada
            </CardContent>
          </Card>
        ) : (
          lancamentos.map((l) => {
            const saldo = saldos.find((s) => s.id === l.saldo_id);
            const bancoObj = bancos.find((b) => b.id === saldo?.banco_id);
            const cat = categorias.find((c) => c.id === l.categoria_id);
            return (
              <Card
                key={l.id}
                className="hover:border-primary/50 transition-colors"
              >
                <CardContent className="p-4 min-h-[88px]">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-500/10">
                      <TrendingUp className="h-4 w-4 text-green-600" />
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
                        <Badge className="text-[10px] px-2 py-0.5">
                          Entrada
                        </Badge>
                        <span className="text-xs text-muted-foreground truncate">
                          {cat?.nome || "–"}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-green-600">
                        + R${" "}
                        {Number(l.valor).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                      <div className="mt-1 flex items-center gap-2 justify-end">
                        {bancoObj && pickLogo(bancoObj) && (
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

                  <div className="flex justify-end mt-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => abrirDialogEditar(l)}>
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
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Dialogs */}
      <EntradaDialog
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

      <EntradasPorBancoDialog
        open={showBancoDialog}
        onOpenChange={setShowBancoDialog}
        bancoInfo={bancoDialogInfo}
        saldosDoBanco={bancoDialogSaldos}
        entradas={bancoDialogEntradas}
        pickLogo={pickLogo}
      />
    </div>
  );
}
