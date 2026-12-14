import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import AppBar from '@mui/material/AppBar'
import Toolbar from '@mui/material/Toolbar'
import Button from '@mui/material/Button'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import MenuIcon from '@mui/icons-material/Menu'
import HomeIcon from '@mui/icons-material/Home'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet'
import FolderIcon from '@mui/icons-material/Folder'
import SchoolIcon from '@mui/icons-material/School'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ExpandLessIcon from '@mui/icons-material/ExpandLess'

/**
 * Barra de navegación fija (desktop + menú hamburguesa en mobile).
 *
 * Problema que resolvemos aquí:
 * Con muchos links, el texto se partía en 2 líneas ("El" arriba / "Proyecto" abajo,
 * "Project" debajo del título, emoji de Yeni abajo). Eso se ve desordenado.
 *
 * Solución clave: `whiteSpace: 'nowrap'` = CSS que dice "no cortes este texto;
 * déjalo siempre en una sola línea horizontal".
 */
const Navbar = () => {
  const [anchorEl, setAnchorEl] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [ocioExpanded, setOcioExpanded] = useState(false)
  const [visible, setVisible] = useState(true)
  const visibleRef = useRef(true)
  const lastScrollYRef = useRef(0)
  const scrollTimeoutRef = useRef(null)
  const open = Boolean(anchorEl)
  const location = useLocation()
  const navigate = useNavigate()
  const navbarTextColor = 'var(--color-navbar-text)'

  /**
   * Estilos compartidos de cada botón del menú desktop.
   * - whiteSpace: 'nowrap' → título del link en 1 sola línea
   * - flexShrink: 0 → el botón no se "aplasta" cuando falta espacio
   * - minWidth: 'auto' → MUI pone un minWidth grande por defecto; lo bajamos
   * - px más chico → cabe más contenido sin saltar de línea
   */
  const navButtonSx = {
    color: navbarTextColor,
    whiteSpace: 'nowrap',
    flexShrink: 0,
    minWidth: 'auto',
    px: 1,
    textShadow: '0 1px 8px rgba(0, 0, 0, 0.45)',
    '&:hover': { bgcolor: 'rgba(212, 180, 131, 0.12)' },
  }

  useEffect(() => {
    const setNavbarVisible = (next) => {
      if (visibleRef.current === next) return
      visibleRef.current = next
      setVisible(next)
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const lastScrollY = lastScrollYRef.current

      if (currentScrollY < lastScrollY) {
        setNavbarVisible(true)
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setNavbarVisible(false)
      }

      lastScrollYRef.current = currentScrollY

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }

      scrollTimeoutRef.current = setTimeout(() => {
        if (window.scrollY > 100) {
          setNavbarVisible(false)
        }
      }, 2000)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current)
      }
    }
  }, [])

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleClose = () => {
    setAnchorEl(null)
  }

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleOcioSection = (section) => {
    handleClose()
    setMobileOpen(false)
    if (location.pathname !== '/ocio') {
      navigate('/ocio', { state: { scrollTo: section } })
    } else {
      const element = document.getElementById(section)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }

  const drawer = (
    <Box sx={{ width: 250, bgcolor: '#1a1a1a', height: '100%', pt: 2 }}>
      <List>
        <ListItem disablePadding>
          <ListItemButton component={Link} to="/" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <HomeIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Home" sx={{ color: 'white' }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton onClick={() => setOcioExpanded(!ocioExpanded)}>
            <ListItemIcon>
              <SportsEsportsIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Ocio" sx={{ color: 'white' }} />
            {ocioExpanded ? <ExpandLessIcon sx={{ color: 'white' }} /> : <ExpandMoreIcon sx={{ color: 'white' }} />}
          </ListItemButton>
        </ListItem>
        
        {ocioExpanded && (
          <List component="div" disablePadding>
            <ListItemButton sx={{ pl: 4 }} onClick={() => handleOcioSection('anime')}>
              <ListItemText primary="Anime" sx={{ color: '#FFD700' }} />
            </ListItemButton>
            <ListItemButton sx={{ pl: 4 }} onClick={() => handleOcioSection('series')}>
              <ListItemText primary="Series" sx={{ color: '#FFD700' }} />
            </ListItemButton>
            <ListItemButton sx={{ pl: 4 }} onClick={() => handleOcioSection('games')}>
              <ListItemText primary="Videojuegos" sx={{ color: '#FFD700' }} />
            </ListItemButton>
            <ListItemButton sx={{ pl: 4 }} onClick={() => handleOcioSection('books')}>
              <ListItemText primary="Libros" sx={{ color: '#FFD700' }} />
            </ListItemButton>
          </List>
        )}

        <ListItem disablePadding>
          <ListItemButton component={Link} to="/presupuestos" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <AccountBalanceWalletIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Presupuestos" sx={{ color: 'white' }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton component={Link} to="/proyectos" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <FolderIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Proyectos" sx={{ color: 'white' }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton component={Link} to="/carrera" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <SchoolIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Calificación" sx={{ color: 'white' }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton component={Link} to="/gym" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <FitnessCenterIcon sx={{ color: 'white' }} />
            </ListItemIcon>
            <ListItemText primary="Gym" sx={{ color: 'white' }} />
          </ListItemButton>
        </ListItem>

        <ListItem disablePadding>
          <ListItemButton component={Link} to="/yeni" onClick={handleDrawerToggle}>
            <ListItemIcon>
              <FavoriteIcon sx={{ color: '#ff6b9d' }} />
            </ListItemIcon>
            <ListItemText primary="Yeni" sx={{ color: '#ff6b9d' }} />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  )

  return (
    <>
      <AppBar position="fixed" sx={{ 
        zIndex: 1400,
        background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0) 100%)',
        color: navbarTextColor,
        boxShadow: 'none',
        borderBottom: '1px solid rgba(212, 180, 131, 0.16)',
        backdropFilter: 'none',
        transition: 'transform 0.3s ease',
        transform: visible ? 'translateY(0)' : 'translateY(-100%)',
      }}>
        {/* flexWrap: 'nowrap' evita que título + links bajen a una segunda fila */}
        <Toolbar
          sx={{
            maxWidth: '1400px',
            width: '100%',
            margin: '0 auto',
            px: 2,
            flexWrap: 'nowrap',
            alignItems: 'center',
            minHeight: { xs: 56, md: 64 },
          }}
        >
          {/* Mobile Menu Icon */}
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { xs: 'block', md: 'none' }, color: navbarTextColor }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              gap: 0.5,
              flexGrow: 1,
              flexWrap: 'nowrap',
              alignItems: 'center',
              justifyContent: 'center',
              overflowX: 'auto',
            }}
          >
            <Button 
              component={Link} 
              to="/" 
              startIcon={<HomeIcon />}
              sx={navButtonSx}
            >
              Home
            </Button>

            <Button
              startIcon={<SportsEsportsIcon />}
              onClick={handleClick}
              sx={navButtonSx}
            >
              Ocio
            </Button>
            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              slotProps={{
                paper: {
                  sx: {
                    bgcolor: 'rgba(12, 11, 10, 0.96)',
                    color: '#e8e2d6',
                    border: '1px solid rgba(212, 180, 131, 0.28)',
                    backgroundImage: 'none',
                  },
                },
              }}
            >
              <MenuItem onClick={() => handleOcioSection('anime')}>
                Anime
              </MenuItem>
              <MenuItem onClick={() => handleOcioSection('series')}>
                Series
              </MenuItem>
              <MenuItem onClick={() => handleOcioSection('games')}>
                Videojuegos
              </MenuItem>
              <MenuItem onClick={() => handleOcioSection('books')}>
                Libros
              </MenuItem>
            </Menu>

            <Button 
              component={Link} 
              to="/presupuestos"
              startIcon={<AccountBalanceWalletIcon />}
              sx={navButtonSx}
            >
              Presupuestos
            </Button>

            <Button 
              component={Link} 
              to="/proyectos"
              startIcon={<FolderIcon />}
              sx={navButtonSx}
            >
              Proyectos
            </Button>

            <Button 
              component={Link} 
              to="/carrera"
              startIcon={<SchoolIcon />}
              sx={navButtonSx}
            >
              Calificación
            </Button>

            <Button 
              component={Link} 
              to="/gym"
              startIcon={<FitnessCenterIcon />}
              sx={navButtonSx}
            >
              Gym
            </Button>

            <Button 
              component={Link} 
              to="/yeni"
              startIcon={<FavoriteIcon />}
              sx={{ ...navButtonSx, color: '#ff6b9d' }}
            >
              Yeni
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 250,
            bgcolor: '#0c0b0a',
            color: '#e8e2d6',
            backgroundImage: 'none',
            borderRight: '1px solid rgba(212, 180, 131, 0.22)',
          },
        }}
      >
        {drawer}
      </Drawer>
    </>
  )
}

export default Navbar
