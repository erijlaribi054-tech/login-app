import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Avatar, 
  Chip, 
  Button, 
  TextField, 
  Tabs, 
  Tab, 
  IconButton, 
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Fade,
  InputAdornment
} from '@mui/material';
import { 
  CheckCircle as CheckCircleIcon, 
  Cancel as CancelIcon, 
  Search as SearchIcon,
  Event as EventIcon,
  Timer as TimerIcon
} from '@mui/icons-material';
import { useAuthStore } from '../../store/authStore';
import chefService from '../../services/chefService';

export const DemandesAValider = () => {
  const { utilisateur: storeUtilisateur } = useAuthStore();
  const [utilisateur, setUtilisateur] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDemande, setSelectedDemande] = useState(null);
  const [openValidation, setOpenValidation] = useState(false);
  const [actionType, setActionType] = useState('');
  const [demandes, setDemandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [commentaire, setCommentaire] = useState('');
  const [processing, setProcessing] = useState(false);

  // Initialize user
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUtilisateur(JSON.parse(storedUser));
      } catch (e) {
        console.error('Error parsing user:', e);
      }
    } else if (storeUtilisateur) {
      setUtilisateur(storeUtilisateur);
    }
  }, [storeUtilisateur]);

  // Fetch data
  useEffect(() => {
    if (utilisateur && utilisateur.id) {
      fetchDemandes();
    }
  }, [utilisateur]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const mapStatut = (statut) => {
    if (!statut) return 'En attente';
    const statuts = {
      'EN_ATTENTE': 'En attente',
      'VALIDEE': 'Validé',
      'REFUSEE': 'Refusé',
      'ANNULEE': 'Annulé'
    };
    return statuts[statut] || statut;
  };

  const fetchDemandes = async () => {
    if (!utilisateur || !utilisateur.id) return;
    try {
      setLoading(true);
      setError(null);
      const chefId = utilisateur.id;
      const response = await chefService.getPendingDemandes(chefId);
      
      const demandesConge = response?.conge || [];
      const demandesTeletravail = response?.teletravail || [];
      
      const allDemandes = [
        ...demandesConge.map(d => ({
          id: d.id,
          type: 'CONGE',
          typeLabel: d.typeConge?.libelle || 'Congé',
          employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Inconnu',
          email: d.user?.email || '',
          dateDebut: d.dateDebut,
          dateFin: d.dateFin,
          jours: d.nombreJours || 0,
          motif: d.motif || '',
          dateDemande: d.dateCreation,
          statut: mapStatut(d.statut),
          urgent: d.urgent || false
        })),
        ...demandesTeletravail.map(d => ({
          id: d.id,
          type: 'TELETRAVAIL',
          typeLabel: 'Télétravail',
          employe: d.user ? `${d.user.prenom || ''} ${d.user.nom || ''}`.trim() : 'Inconnu',
          email: d.user?.email || '',
          dateDebut: d.dateDebut,
          dateFin: d.dateFin,
          jours: d.nombreJours || 0,
          motif: d.motif || '',
          dateDemande: d.dateCreation,
          statut: mapStatut(d.statut),
          urgent: d.urgent || false
        }))
      ];
      
      setDemandes(allDemandes);
    } catch (err) {
      setError('Erreur lors du chargement des demandes');
    } finally {
      setLoading(false);
    }
  };

  const filteredDemandes = demandes.filter((d) => {
    const matchesSearch = d.employe.toLowerCase().includes(searchTerm.toLowerCase());
    if (tabValue === 0) return matchesSearch;
    if (tabValue === 1) return matchesSearch && d.statut === 'En attente';
    if (tabValue === 2) return matchesSearch && d.statut === 'Validé';
    if (tabValue === 3) return matchesSearch && d.statut === 'Refusé';
    return matchesSearch;
  });

  const handleValidation = (action, demande) => {
    setActionType(action);
    setSelectedDemande(demande);
    setCommentaire('');
    setOpenValidation(true);
  };

  const submitValidation = async () => {
    if (!selectedDemande) return;
    setProcessing(true);
    try {
      const isConge = selectedDemande.type === 'CONGE';
      if (actionType === 'valider') {
        isConge ? await chefService.approveConge(selectedDemande.id, commentaire) 
                : await chefService.approveTeletravail(selectedDemande.id, commentaire);
      } else {
        if (!commentaire.trim()) { setError('Un motif est obligatoire pour un refus'); setProcessing(false); return; }
        isConge ? await chefService.rejectConge(selectedDemande.id, commentaire) 
                : await chefService.rejectTeletravail(selectedDemande.id, commentaire);
      }
      await fetchDemandes();
      setOpenValidation(false);
    } catch (err) {
      setError('Erreur lors du traitement de la demande');
    } finally {
      setProcessing(false);
    }
  };

  const stats = {
    pending: demandes.filter(d => d.statut === 'En attente').length,
    urgent: demandes.filter(d => d.urgent && d.statut === 'En attente').length
  };

  return (
    <Box sx={{ p: 4, maxWidth: 1400, mx: 'auto' }} className="animate-fade-in">
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Box>
          <Typography variant="h4" fontWeight={800} gutterBottom sx={{ letterSpacing: '-0.02em' }}>
            Validation des Demandes
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gérez les congés et le télétravail de votre équipe
          </Typography>
        </Box>
        
        {stats.urgent > 0 && (
          <Alert severity="warning" icon={<TimerIcon fontSize="inherit" />} sx={{ borderRadius: 3, fontWeight: 600 }}>
            {stats.urgent} demande{stats.urgent > 1 ? 's' : ''} urgente{stats.urgent > 1 ? 's' : ''} en attente !
          </Alert>
        )}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>{error}</Alert>}

      <Paper sx={{ borderRadius: 4, overflow: 'hidden', border: '1px solid', borderColor: 'divider', boxShadow: 'var(--shadow-premium)' }}>
        <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Tabs 
            value={tabValue} 
            onChange={(e, v) => setTabValue(v)}
            sx={{ 
              '& .MuiTab-root': { fontWeight: 600, minWidth: 100, borderRadius: 2, textTransform: 'none' },
              '& .Mui-selected': { color: 'var(--color-primary)' }
            }}
          >
            <Tab label={`Toutes (${demandes.length})`} />
            <Tab label="En attente" />
            <Tab label="Validées" />
            <Tab label="Refusées" />
          </Tabs>

          <TextField
            placeholder="Rechercher un employé..."
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ width: 300, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
        </Box>

        <TableContainer>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ bgcolor: 'var(--bg-subtle)' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>EMPLOYÉ</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>TYPE</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>PÉRIODE</TableCell>
                <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>STATUT</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: 'text.secondary' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                    <CircularProgress size={32} />
                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>Chargement des données...</Typography>
                  </TableCell>
                </TableRow>
              ) : filteredDemandes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                    <Typography variant="body1" color="text.secondary">Aucune demande trouvée.</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredDemandes.map((d) => (
                  <TableRow key={`${d.type}-${d.id}`} hover sx={{ '&:last-child td': { border: 0 } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: d.type === 'CONGE' ? 'var(--color-primary-light)' : 'var(--color-info)',
                            fontWeight: 700,
                            borderRadius: '12px'
                          }}
                        >
                          {d.employe.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700}>{d.employe}</Typography>
                          <Typography variant="caption" color="text.secondary">{d.email}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip 
                          label={d.typeLabel} 
                          size="small" 
                          variant="outlined"
                          sx={{ 
                            fontWeight: 600, 
                            borderColor: d.type === 'CONGE' ? 'rgba(124, 58, 237, 0.2)' : 'rgba(14, 165, 233, 0.2)',
                            color: d.type === 'CONGE' ? '#7c3aed' : '#0ea5e9'
                          }} 
                        />
                        {d.urgent && (
                          <Chip label="Urgent" size="small" color="error" variant="filled" sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800 }} />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <EventIcon fontSize="small" sx={{ color: 'text.disabled' }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            Du {formatDate(d.dateDebut)} au {formatDate(d.dateFin)}
                          </Typography>
                          <Typography variant="caption" color="text.tertiary">
                            Durée : {d.jours} jour{d.jours > 1 ? 's' : ''}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={d.statut} 
                        size="small"
                        sx={{ 
                          fontWeight: 700,
                          bgcolor: d.statut === 'Validé' ? 'success.light' : d.statut === 'Refusé' ? 'error.light' : 'warning.light',
                          color: d.statut === 'Validé' ? 'success.dark' : d.statut === 'Refusé' ? 'error.dark' : 'warning.dark',
                          opacity: 0.9
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      {d.statut === 'En attente' ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                          <Tooltip title="Accepter la demande">
                            <Button 
                              size="small" 
                              variant="contained" 
                              color="success"
                              onClick={() => handleValidation('valider', d)}
                              sx={{ px: 2, borderRadius: 2, fontSize: '0.75rem', fontWeight: 700 }}
                            >
                              Accepter
                            </Button>
                          </Tooltip>
                          <Tooltip title="Refuser la demande">
                            <Button 
                              size="small" 
                              variant="outlined" 
                              color="error"
                              onClick={() => handleValidation('refuser', d)}
                              sx={{ px: 2, borderRadius: 2, fontSize: '0.75rem', fontWeight: 700 }}
                            >
                              Refuser
                            </Button>
                          </Tooltip>
                        </Box>
                      ) : (
                        <Typography variant="caption" sx={{ fontStyle: 'italic', color: 'text.disabled' }}>
                          Demande traitée
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Validation Dialog */}
      <Dialog 
        open={openValidation} 
        onClose={() => setOpenValidation(false)}
        PaperProps={{ sx: { borderRadius: 4, p: 1, minWidth: 400 } }}
      >
        <DialogTitle sx={{ fontWeight: 800 }}>
          {actionType === 'valider' ? 'Approuver la demande' : 'Refuser la demande'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Employé : <strong>{selectedDemande?.employe}</strong><br/>
            Type : <strong>{selectedDemande?.typeLabel}</strong>
          </Typography>
          <TextField
            autoFocus
            fullWidth
            multiline
            rows={3}
            label={actionType === 'valider' ? "Message d'accompagnement (optionnel)" : "Motif du refus (obligatoire)"}
            placeholder="..."
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button onClick={() => setOpenValidation(false)} color="inherit" variant="text" sx={{ fontWeight: 600 }}>
            Annuler
          </Button>
          <Button 
            onClick={submitValidation} 
            disabled={processing}
            variant="contained" 
            color={actionType === 'valider' ? "success" : "error"}
            sx={{ px: 4, borderRadius: 2, fontWeight: 700 }}
          >
            {processing ? <CircularProgress size={20} color="inherit" /> : 'Confirmer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DemandesAValider;
