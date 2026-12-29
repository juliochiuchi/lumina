import { Link } from "@tanstack/react-router"
import {
  BarChart3,
  Building2,
  CalendarRange,
  FileDown,
  FileUp,
  FileText,
  Gem,
  HandCoins,
  LogOut,
  Receipt,
  ScrollText,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Tags,
  User,
  Users,
  Wallet,
} from "lucide-react"

import { useAuth } from "@/contexts/use-auth"
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarTrigger,
} from "@/components/ui/menubar"

export function AppMenubar() {
  const { isAdmin, logout } = useAuth()

  return (
    <div className="p-4">
      <Menubar className="flex h-auto items-center justify-between rounded-full border bg-background px-3 py-1.5 shadow-sm">
        <div className="flex items-center gap-2 md:gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 pl-2 pr-2 md:pr-4 text-sm font-semibold">
            <Gem className="h-4 w-4" />
            <span className="hidden sm:inline">Lumina</span>
          </Link>

          <div className="flex items-center gap-1">
            <MenubarMenu>
              <MenubarTrigger className="gap-2 px-2 md:px-3">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden md:inline">Financeiro</span>
              </MenubarTrigger>
              <MenubarContent>
                <MenubarItem asChild>
                  <Link to="/" className="flex items-center gap-2">
                    <Wallet className="h-4 w-4" />
                    Fluxo de caixa
                  </Link>
                </MenubarItem>
                <MenubarItem asChild>
                  <Link to="/accountability" className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4" />
                    Prestação de contas (gráficos)
                  </Link>
                </MenubarItem>
                <MenubarItem asChild>
                  <Link to="/annual_presentation" className="flex items-center gap-2">
                    <CalendarRange className="h-4 w-4" />
                    Prestação de contas (relatórios)
                  </Link>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="gap-2 px-2 md:px-3">
                <HandCoins className="h-4 w-4" />
                <span className="hidden md:inline">Contribuições</span>
              </MenubarTrigger>
              <MenubarContent>
                <MenubarItem asChild>
                  <Link to="/contributors" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Contribuintes
                  </Link>
                </MenubarItem>
                <MenubarItem asChild>
                  <Link to="/opening_contributions" className="flex items-center gap-2">
                    <CalendarRange className="h-4 w-4" />
                    Abertura de Contribuições
                  </Link>
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="gap-2 px-2 md:px-3">
                <FileText className="h-4 w-4" />
                <span className="hidden md:inline">Documentos</span>
              </MenubarTrigger>
              <MenubarContent>
                <MenubarItem asChild>
                  <Link
                    to="https://drive.google.com/drive/u/1/folders/15KgESYnFf3L28pjdFqKiNAxu7A9rFYE9"
                    className="flex items-center gap-2"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Receipt className="h-4 w-4" />
                    Recibos
                  </Link>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem disabled className="gap-2">
                  <FileUp className="h-4 w-4" />
                  Importar
                </MenubarItem>
                <MenubarItem disabled className="gap-2">
                  <FileDown className="h-4 w-4" />
                  Exportar
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>

            <MenubarMenu>
              <MenubarTrigger className="gap-2 px-2 md:px-3">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="hidden md:inline">Configurações</span>
              </MenubarTrigger>
              <MenubarContent>
                <MenubarItem asChild>
                  <Link to="/sectors" className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    Setores
                  </Link>
                </MenubarItem>
                <MenubarItem asChild>
                  <Link to="/categories" className="flex items-center gap-2">
                    <Tags className="h-4 w-4" />
                    Categorias
                  </Link>
                </MenubarItem>
                <MenubarSeparator />
                <MenubarItem asChild>
                  <Link to="/users" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Usuários
                  </Link>
                </MenubarItem>
                {isAdmin ? (
                  <MenubarItem asChild>
                    <Link to="/logs" className="flex items-center gap-2">
                      <ScrollText className="h-4 w-4" />
                      Logs
                    </Link>
                  </MenubarItem>
                ) : null}
                <MenubarItem disabled className="gap-2 disabled:cursor-not-allowed">
                  <Settings className="h-4 w-4" />
                  Preferências
                </MenubarItem>
              </MenubarContent>
            </MenubarMenu>
          </div>
        </div>

        <MenubarMenu>
          <MenubarTrigger className="flex h-9 w-9 items-center justify-center rounded-full bg-muted p-0 hover:bg-accent data-[state=open]:bg-accent">
            <User className="h-5 w-5 text-muted-foreground" />
          </MenubarTrigger>
          <MenubarContent align="end" className="min-w-48">
            <MenubarItem
              className="gap-2 text-rose-400 focus:bg-rose-500/10 focus:text-rose-300"
              onSelect={() => {
                void logout()
              }}
            >
              <LogOut className="h-4 w-4" />
              Sair
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
