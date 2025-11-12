"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Command, CommandGroup, CommandItem, CommandList, CommandEmpty, CommandInput } from "@/components/ui/command";

export default function LancamentoDialog({
  open,
  onOpenChange,
  editing,
  descricao,
  setDescricao,
  valor,
  setValor,
  tipo,
  setTipo,
  categoria,
  setCategoria,
  categorias = [],
  openCat,
  setOpenCat,
  novaCategoria,
  setNovaCategoria,
  handleCreateCategoria,
  saldos,
  bancos,
  banco,
  setBanco,
  loading,
  handleSalvar,
  pickLogo,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editing ? "✏️ Editar Lançamento" : "➕ Novo Lançamento"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <div>
            <Label>Descrição</Label>
            <Input
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex: Salário, Aluguel..."
            />
          </div>

          <div>
            <Label>Valor</Label>
            <Input
              type="number"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div>
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">Entrada</SelectItem>
                <SelectItem value="saida">Saída</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Categoria</Label>
            <Popover open={openCat} onOpenChange={setOpenCat}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  role="combobox"
                >
                  {categorias.find((c) => c.id === categoria)?.nome ||
                    "Selecione ou crie uma categoria"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="p-0 w-full">
                <Command>
                  <CommandInput
                    placeholder="Pesquisar categoria..."
                    value={novaCategoria}
                    onValueChange={setNovaCategoria}
                  />
                  <CommandList>
                    <CommandEmpty>
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        onClick={() => {
                          const nome = (novaCategoria || "").trim() || "Nova Categoria";
                          handleCreateCategoria(nome);
                          setOpenCat(false);
                        }}
                      >
                        ➕ Criar "{novaCategoria || "nova categoria"}"
                      </Button>
                    </CommandEmpty>
                    <CommandGroup>
                      {categorias.map((c) => (
                        <CommandItem
                          key={c.id}
                          onSelect={() => {
                            setCategoria(c.id);
                            setOpenCat(false);
                          }}
                        >
                          {c.nome}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label>Banco</Label>
            <Select value={banco} onValueChange={setBanco}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o banco" />
              </SelectTrigger>
              <SelectContent>
                {saldos.map((s) => {
                  const bancoInfo = bancos.find((b) => b.id === s.banco_id);
                  return (
                    <SelectItem key={s.id} value={s.id}>
                      <div className="flex items-center gap-3">
                        {bancoInfo && (
                          <img src={pickLogo(bancoInfo)} width={20} height={20} alt="" />
                        )}
                        <span>
                          {s.nome_conta} - {bancoInfo?.nome}
                        </span>
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button onClick={handleSalvar} disabled={loading}>
            {loading ? "Salvando..." : "Salvar"}
          </Button>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
