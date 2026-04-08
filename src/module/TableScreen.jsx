import React, { useEffect, useState } from 'react';
import { Container, Pagination, PaginationItem, PaginationLink, Row, Col, Modal, ModalHeader, ModalBody, ModalFooter, Button as ReactstrapButton } from 'reactstrap';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DataTable2, DateTime } from 'asab_webui_components';
import { Eye, CodeSquare } from "react-bootstrap-icons";

export function TableScreen() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const [allData, setAllData] = useState([]);
	const [loading, setLoading] = useState(true);
	const [currentPage, setCurrentPage] = useState(0);
	const [pageSize, setPageSize] = useState(10);

	// Modal state for meme
	const [modalOpen, setModalOpen] = useState(false);
	const [currentMeme, setCurrentMeme] = useState({ title: '', url: '' });
	const [currentUser, setCurrentUser] = useState('');
	const [fetchingMeme, setFetchingMeme] = useState(false);

	useEffect(() => {
		const fetchData = async () => {
			try {
				const res = await fetch('https://devtest.teskalabs.com/data');
				const json = await res.json();
				setAllData(json.data || []);
			} catch (error) {
				console.log("Data fetch failed", error);
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, []);

	const fetchMemeForUser = async (username) => {
		setFetchingMeme(true);
		setCurrentUser(username);
		setCurrentMeme({ title: '', url: '' });
		setModalOpen(true);
		try {
			const response = await fetch('https://meme-api.com/gimme/ProgrammerHumor');
			if (!response.ok) throw new Error('Failed to fetch meme');
			const data = await response.json();
			setCurrentMeme({ title: data.title, url: data.url });
		} catch (error) {
			console.error(error);
			setCurrentMeme({ title: t('Custom|Error', 'Failed to load meme'), url: '' });
		} finally {
			setFetchingMeme(false);
		}
	};

	const toggleModal = () => setModalOpen(!modalOpen);

	const totalPages = Math.ceil(allData.length / pageSize);
	const paginatedData = allData.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

	const handlePageChange = (page) => {
		if (page >= 0 && page < totalPages) setCurrentPage(page);
	};

	const columns = [
		{
			name: 'username',
			label: t('Table|Username'),
			render: (wrapper) => {
				const row = wrapper.row;
				return <span title={row.id} style={{ cursor: "pointer" }}>{row.username}</span>;
			}
		},
		{
			name: 'created',
			label: t('Table|Created'),
			render: (wrapper) => <DateTime value={wrapper.row.created * 1000} />
		},
		{
			name: 'last_sign_in',
			label: t('Table|LastSignIn'),
			render: (wrapper) => <DateTime value={wrapper.row.last_sign_in * 1000} />
		},
		{
			name: 'address',
			label: t('Table|Address'),
			render: (wrapper) => wrapper.row.address
		},
		{
			name: 'meme',
			label: t('Table|Meme', 'Meme'),
			render: (wrapper) => {
				const row = wrapper.row;
				return (
					<CodeSquare
						style={{ cursor: "pointer", color: "#dc3545" }}
						onClick={() => fetchMemeForUser(row.username)}
					/>
				);
			}
		},
		{
			name: 'actions',
			label: t('Table|Actions'),
			render: (wrapper) => {
				const row = wrapper.row;
				return (
					<Eye
						style={{ cursor: "pointer", color: "#0d6efd" }}
						onClick={() => navigate(`/detail/${row.id}`)}
					/>
				);
			}
		}
	];

	return (
		<Container className='h-100'>
			<DataTable2
				columns={columns}
				rows={paginatedData}
				loading={loading}
				pageSize={pageSize}
				totalCount={allData.length}
				manualPagination={true}
			/>
			{!loading && allData.length > 0 && (
				<Row className="mt-3">
					<Col className="d-flex justify-content-center">
						<Pagination>
							<PaginationItem disabled={currentPage === 0}>
								<PaginationLink first onClick={() => handlePageChange(0)} />
							</PaginationItem>
							<PaginationItem disabled={currentPage === 0}>
								<PaginationLink previous onClick={() => handlePageChange(currentPage - 1)} />
							</PaginationItem>
							{[...Array(Math.min(5, totalPages))].map((_, i) => {
								let pageNum;
								if (totalPages <= 5) pageNum = i;
								else if (currentPage < 2) pageNum = i;
								else if (currentPage > totalPages - 3) pageNum = totalPages - 5 + i;
								else pageNum = currentPage - 2 + i;
								return (
									<PaginationItem key={pageNum} active={pageNum === currentPage}>
										<PaginationLink onClick={() => handlePageChange(pageNum)}>
											{pageNum + 1}
										</PaginationLink>
									</PaginationItem>
								);
							})}
							<PaginationItem disabled={currentPage === totalPages - 1}>
								<PaginationLink next onClick={() => handlePageChange(currentPage + 1)} />
							</PaginationItem>
							<PaginationItem disabled={currentPage === totalPages - 1}>
								<PaginationLink last onClick={() => handlePageChange(totalPages - 1)} />
							</PaginationItem>
						</Pagination>
					</Col>
				</Row>
			)}

			{/* Meme Modal */}
			<Modal isOpen={modalOpen} toggle={toggleModal} size="lg">
				<ModalHeader toggle={toggleModal}>
					{fetchingMeme ? t('Modal|Loading', 'Fetching meme...') : `${t('Modal|MemeFor', 'Meme for')} ${currentUser}`}
				</ModalHeader>
				<ModalBody className="text-center">
					{fetchingMeme ? (
						<div className="text-center p-4">
							<div className="spinner-border text-primary" role="status">
								<span className="visually-hidden">Loading...</span>
							</div>
						</div>
					) : currentMeme.url ? (
						<>
							<img src={currentMeme.url} alt="Meme" style={{ maxWidth: '100%', maxHeight: '60vh', objectFit: 'contain' }} />
							{currentMeme.title && <p className="mt-2 text-muted">{currentMeme.title}</p>}
						</>
					) : (
						<p>{t('Modal|Error', 'Could not load meme. Try again.')}</p>
					)}
				</ModalBody>
				<ModalFooter>
					<ReactstrapButton color="secondary" onClick={toggleModal}>
						{t('Modal|Close', 'Close')}
					</ReactstrapButton>
				</ModalFooter>
			</Modal>
		</Container>
	);
}
