'use client';

import * as React from 'react';
import { useEffect, useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, queryAPI } from '@/lib/utils';
import { useKindeBrowserClient } from "@kinde-oss/kinde-auth-nextjs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { usePathname } from 'next/navigation'
import { LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { adminEmails, leadEmails, teamRoutes, leadRoutes, adminRoutes, navbarRoutes, publicRoutes, teamEmails } from "@/lib/config";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useContext } from "react"
import { NavbarContext } from "@/lib/NavbarProvider"
import Link from 'next/link';
import { Label } from '../../label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../select';

// Simple logo component for the navbar
const Logo = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg width='1em' height='1em' viewBox='0 0 324 323' fill='currentColor' xmlns='http://www.w3.org/2000/svg' {...props}>
      <rect
        x='88.1023'
        y='144.792'
        width='151.802'
        height='36.5788'
        rx='18.2894'
        transform='rotate(-38.5799 88.1023 144.792)'
        fill='currentColor'
      />
      <rect
        x='85.3459'
        y='244.537'
        width='151.802'
        height='36.5788'
        rx='18.2894'
        transform='rotate(-38.5799 85.3459 244.537)'
        fill='currentColor'
      />
    </svg>
  );
};

// Hamburger icon component
const HamburgerIcon = ({ className, ...props }: React.SVGAttributes<SVGElement>) => (
  <svg
    className={cn('pointer-events-none', className)}
    width={16}
    height={16}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M4 12L20 12"
      className="origin-center -translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-x-0 group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[315deg]"
    />
    <path
      d="M4 12H20"
      className="origin-center transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.8)] group-aria-expanded:rotate-45"
    />
    <path
      d="M4 12H20"
      className="origin-center translate-y-[7px] transition-all duration-300 ease-[cubic-bezier(.5,.85,.25,1.1)] group-aria-expanded:translate-y-0 group-aria-expanded:rotate-[135deg]"
    />
  </svg>
);

// User Menu Component
const UserMenu = ({
  userName = 'John Doe',
  userEmail = 'john@example.com',
  userAvatar,
  onItemClick,
  dialogControl,
}: {
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  onItemClick?: (item: string) => void;
  dialogControl: (open: boolean) => void;
}) => {
  return <NavigationMenuItem>
    <NavigationMenuTrigger className="text-muted-foreground h-10">
      <Button variant="ghost" className="h-10 px-2 py-0 hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground">
        <Avatar className="h-7 w-7">
          <AvatarImage src={userAvatar} alt={userName} />
          <AvatarFallback className="text-xs">
            {userName.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
      </Button>
    </NavigationMenuTrigger>
    <NavigationMenuContent className="!w-56 px-1 py-1 !-ml-33">
      <div className="px-2 py-1.5 text-sm font-medium data-[inset]:pl-8">
        <div className="flex flex-col space-y-1">
          <p className="text-sm font-medium leading-none">{userName}</p>
          <p className="text-xs leading-none text-muted-foreground">
            {userEmail}
          </p>
        </div>
      </div>
      <div className="bg-border -mx-1 my-1 h-px" />
      <div
        onClick={(e) => { e.preventDefault(); dialogControl(true) }}
        className="hover:bg-accent hover:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 dark:data-[variant=destructive]:hover:bg-destructive/20 data-[variant=destructive]:hover:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer"
      >
        Personal Information
      </div>
      <LogoutLink postLogoutRedirectURL="/">
        <div onClick={() => onItemClick?.('logout')} className="hover:bg-accent hover:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:hover:bg-destructive/10 dark:data-[variant=destructive]:hover:bg-destructive/20 data-[variant=destructive]:hover:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 cursor-pointer">
          Log Out
        </div>
      </LogoutLink>
    </NavigationMenuContent>
  </NavigationMenuItem>;
};

// Types
export interface NavbarNavItem {
  href: string;
  label: string;
  disabled?: boolean;
  hidden?: boolean;
}

export interface NavbarProps extends React.HTMLAttributes<HTMLElement> {
  logo?: React.ReactNode;
  logoHref?: string;
  navigationLinks?: NavbarNavItem[];
  userName?: string;
  userEmail?: string;
  userAvatar?: string;
  notificationCount?: number;
  onInfoItemClick?: (item: string) => void;
  onNotificationItemClick?: (item: string) => void;
  onUserItemClick?: (item: string) => void;
}

export const Navbar = React.forwardRef<HTMLElement, NavbarProps>(
  (
    {
      className,
      onUserItemClick,
      ...props
    },
    ref
  ) => {
    const pathname = usePathname()

    const { user, isLoading, isAuthenticated } = useKindeBrowserClient();

    const [isMobile, setIsMobile] = useState(false);
    const containerRef = useRef<HTMLElement>(null);

    useEffect(() => {
      const checkWidth = () => {
        if (containerRef.current) {
          const width = containerRef.current.offsetWidth;
          setIsMobile(width < 768); // 768px is md breakpoint
        }
      };

      checkWidth();

      const resizeObserver = new ResizeObserver(checkWidth);
      if (containerRef.current) {
        resizeObserver.observe(containerRef.current);
      }

      return () => {
        resizeObserver.disconnect();
      };
    }, []);

    // Combine refs
    const combinedRef = React.useCallback((node: HTMLElement | null) => {
      containerRef.current = node;
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    }, [ref]);

    const [actualNavigationLinks, setActualNavigationLinks] = useState<NavbarNavItem[]>([]);

    useEffect(() => {
      if (!isLoading) {
        if (!isAuthenticated) {
          setActualNavigationLinks(navbarRoutes.filter((item: NavbarNavItem) => publicRoutes.includes(item.href)));
          return;
        }
        const userEmail = user!.email!;
        if (adminEmails.includes(userEmail)) {
          setActualNavigationLinks(navbarRoutes.filter((item: NavbarNavItem) => adminRoutes.includes(item.href)));
        } else if (leadEmails.includes(userEmail)) {
          setActualNavigationLinks(navbarRoutes.filter((item: NavbarNavItem) => leadRoutes.includes(item.href)));
        } else {
          setActualNavigationLinks(navbarRoutes.filter((item: NavbarNavItem) => teamRoutes.includes(item.href)));
        }
      }
    }, [isLoading, user, isAuthenticated]);

    const [dialogOpen, setDialogOpen] = useState(false);
    const [cluster, setCluster] = useState<string>("");
    const [event, setEvent] = useState<string>("");
    const clusters = ["Finance", "PFL", "Marketing", "Entrepreneurship", "Hospitality", "Business Management"];
    const events = ["ACT", "AAM", "ASM", "BFS", "BLTDM", "BSM", "BTDM", "ENT", "ETDM", "FTDM", "FMS", "HTDM", "HLM", "HRM", "MCS", "MTDM", "PFL", "QSRM", "RFSM", "RMS", "SEM", "STDM", "TTDM"];
    const [isAPIRequesting, setIsAPIRequesting] = useState(false);

    useEffect(() => {
      async function main() {
        const { cluster, event } = await queryAPI("user", "get-personal-information");
        setCluster(cluster);
        setEvent(event);
      }
      main();
    }, []);

    const { showNavbar } = useContext(NavbarContext)
    if (!showNavbar) return;
    if (pathname === "/" || pathname.startsWith("/upload")) return;

    return (
      <>
        <header
          ref={combinedRef}
          className={cn(
            'sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 md:px-6 [&_*]:no-underline mb-4',
            className
          )}
          {...props}
        >
          <div className="container mx-auto flex h-16 max-w-screen-2xl items-center gap-4">
            {/* Left side - Logo and Mobile Menu */}
            <div className="flex items-center gap-2">
              {/* Mobile menu trigger */}
              {isMobile && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      className="group h-9 w-9 hover:bg-accent hover:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
                      variant="ghost"
                      size="icon"
                    >
                      <HamburgerIcon />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-48 p-2 mt-1">
                    <NavigationMenu className="max-w-none">
                      <NavigationMenuList className="flex-col items-start gap-1">
                        {actualNavigationLinks.map((link, index) => (
                          !link.disabled ? (
                            <NavigationMenuItem key={index} className={`w-full`}>
                              <Link href={(link.href && link.href !== pathname) ? link.href : ""}>
                                <button
                                  className={`flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground cursor-pointer no-underline ${link.href === pathname ? 'bg-accent text-accent-foreground outline-none' : ''}`}
                                >
                                  {link.label}
                                </button>
                              </Link>
                            </NavigationMenuItem>
                          ) : (
                            <Tooltip key={index}>
                              <TooltipTrigger asChild>
                                <NavigationMenuItem className={`w-full`}>
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      document.getElementById(`tooltip-${index}`)!.blur();
                                    }}
                                    className={`flex w-full items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground cursor-pointer no-underline opacity-50 cursor-not-allowed`}
                                    id={`tooltip-${index}`}
                                  >
                                    {link.label}
                                  </button>
                                </NavigationMenuItem>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Coming Soon</p>
                              </TooltipContent>
                            </Tooltip>
                          )
                        ))}
                      </NavigationMenuList>
                    </NavigationMenu>
                  </PopoverContent>
                </Popover>
              )}
              {/* Logo */}
              <Link href="/home">
                <button
                  className="flex items-center space-x-2 text-primary hover:text-primary/90 transition-colors cursor-pointer"
                >
                  <span className="hidden font-bold text-2xl sm:inline-block">WBETrain</span>
                </button>
              </Link>
            </div>

            {/* Center - Navigation menu (desktop only) */}
            {!isMobile && (
              <div className="flex-1 flex justify-center">
                <NavigationMenu viewport={false}>
                  <NavigationMenuList className="gap-1">
                    {actualNavigationLinks.map((link, index) => (
                      !link.hidden && (
                        !link.disabled ? (
                          <NavigationMenuItem key={index}>
                            <NavigationMenuLink
                              className={`text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 ${link.href === pathname ? 'bg-accent text-accent-foreground outline-none' : ''}`}
                              asChild
                            >
                              <Link href={(link.href && link.href !== pathname) ? link.href : ""}>
                                {link.label}
                              </Link>
                            </NavigationMenuLink>
                          </NavigationMenuItem>
                        ) : (
                          <Tooltip key={index}>
                            <TooltipTrigger asChild>
                              <NavigationMenuItem>
                                <NavigationMenuLink
                                  href={link.href}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    document.getElementById(`tooltip-${index}`)!.blur();
                                  }}
                                  className={`text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed`}
                                  id={`tooltip-${index}`}
                                >
                                  {link.label}
                                </NavigationMenuLink>
                              </NavigationMenuItem>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Coming Soon</p>
                            </TooltipContent>
                          </Tooltip>
                        )
                      )
                    ))}
                    {
                      !isLoading && isAuthenticated && teamEmails.includes(user!.email!) && actualNavigationLinks.length > 0 && (
                        <NavigationMenuItem>
                          <NavigationMenuTrigger className="text-muted-foreground h-10">Tools</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="grid w-[120px] gap-4">
                              <li>
                                <NavigationMenuLink asChild>
                                  {
                                    !actualNavigationLinks.find((link) => link.label === "Statistics")!.disabled ? (
                                      <Link href="/statistics" className="font-medium px-2.5">
                                        <div>Statistics</div>
                                      </Link>
                                    ) : (
                                      <Tooltip>
                                        <TooltipTrigger asChild className={cn(navigationMenuTriggerStyle(), "font-medium", "text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-full items-left justify-start rounded-md bg-background px-2.5 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed")}>
                                          <div className="font-medium">Statistics</div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Coming Soon</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    )
                                  }
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                  {
                                    leadEmails.includes(user!.email!) && (
                                      !actualNavigationLinks.find((link) => link.label === "Question Bank")!.disabled ? (
                                        <Link href="/question-bank" className="font-medium px-2.5">
                                          <div>Question Bank</div>
                                        </Link>
                                      ) : (
                                        <Tooltip>
                                          <TooltipTrigger asChild className={cn(navigationMenuTriggerStyle(), "font-medium", "text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-full items-left justify-start rounded-md bg-background px-2.5 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed")}>
                                            <div className="font-medium">Question Bank</div>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>Coming Soon</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      )
                                    )
                                  }
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                  {
                                    leadEmails.includes(user!.email!) && (
                                      !actualNavigationLinks.find((link) => link.label === "KPI Lookup")!.disabled ? (
                                        <Link href="/kpi-lookup" className="font-medium px-2.5">
                                          <div>KPI Lookup</div>
                                        </Link>
                                      ) : (
                                        <Tooltip>
                                          <TooltipTrigger asChild className={cn(navigationMenuTriggerStyle(), "font-medium", "text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-full items-left justify-start rounded-md bg-background px-2.5 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed")}>
                                            <div className="font-medium">KPI Lookup</div>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                            <p>Coming Soon</p>
                                          </TooltipContent>
                                        </Tooltip>
                                      )
                                    )
                                  }
                                </NavigationMenuLink>
                              </li>
                            </ul>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      )
                    }
                    {
                      !isLoading && isAuthenticated && adminEmails.includes(user!.email!) && actualNavigationLinks.length > 0 && (
                        <NavigationMenuItem>
                          <NavigationMenuTrigger className="text-muted-foreground h-10">Management</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="grid w-[220px] gap-4">
                              <li>
                                <NavigationMenuLink asChild>
                                  {
                                    !actualNavigationLinks.find((link) => link.label === "User Management")!.disabled ? (
                                      <Link href="/user-management" className="font-medium px-2.5">
                                        <div>User Management</div>
                                      </Link>
                                    ) : (
                                      <Tooltip>
                                        <TooltipTrigger asChild className={cn(navigationMenuTriggerStyle(), "font-medium", "text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-full items-left justify-start rounded-md bg-background px-2.5 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed")}>
                                          <div className="font-medium">User Management</div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Coming Soon</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    )
                                  }
                                </NavigationMenuLink>
                                <NavigationMenuLink asChild>
                                  {
                                    !actualNavigationLinks.find((link) => link.label === "Announcements Management")!.disabled ? (
                                      <Link href="/announcements-management" className="font-medium px-2.5">
                                        <div>Announcements Management</div>
                                      </Link>
                                    ) : (
                                      <Tooltip>
                                        <TooltipTrigger asChild className={cn(navigationMenuTriggerStyle(), "font-medium", "text-muted-foreground hover:text-primary py-1.5 font-medium transition-colors cursor-pointer group inline-flex h-10 w-full items-left justify-start rounded-md bg-background px-2.5 py-2 text-sm focus:bg-accent focus:text-accent-foreground focus:outline-none opacity-50 cursor-not-allowed")}>
                                          <div className="font-medium">Announcements Management</div>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                          <p>Coming Soon</p>
                                        </TooltipContent>
                                      </Tooltip>
                                    )
                                  }
                                </NavigationMenuLink>
                              </li>
                            </ul>
                          </NavigationMenuContent>
                        </NavigationMenuItem>
                      )
                    }
                  </NavigationMenuList>
                </NavigationMenu>
              </div>
            )}

            {/* Right side - User menu */}
            <div className="flex items-center gap-4">
              <NavigationMenu viewport={false}>
                <NavigationMenuList>
                  <UserMenu
                    userName={(isLoading || !isAuthenticated) ? "" : user!.given_name + " " + user!.family_name}
                    userEmail={(isLoading || !isAuthenticated) ? "" : user!.email!}
                    userAvatar={(isLoading || !isAuthenticated) ? "" : user!.picture!}
                    onItemClick={onUserItemClick}
                    dialogControl={setDialogOpen}
                  />
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          </div>
        </header>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl overflow-y-scroll max-h-screen">
            <DialogHeader>
              <DialogTitle>Edit Personal Information</DialogTitle>
            </DialogHeader>
            <div className="flex flex-cols-2 gap-4">
              <div className="space-y-2 flex-1">
                <Label htmlFor="status">Cluster</Label>
                <Select
                  value={cluster}
                  onValueChange={setCluster}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {
                      clusters.map((cluster, index) => (
                        <SelectItem key={index} value={cluster}>{cluster}</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 flex-1">
                <Label htmlFor="type">Event</Label>
                <Select
                  value={event}
                  onValueChange={setEvent}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    {
                      events.map((cluster, index) => (
                        <SelectItem key={index} value={cluster}>{cluster}</SelectItem>
                      ))
                    }
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90" onClick={async () => {
                setIsAPIRequesting(true);
                await queryAPI("user", "set-personal-information", { cluster, event });
                setIsAPIRequesting(false);
                setDialogOpen(false);
              }} disabled={isAPIRequesting}>
                Save Personal Information
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }
);

Navbar.displayName = 'Navbar';

export { Logo, HamburgerIcon, UserMenu };
