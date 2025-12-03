function transactionReports() {
    return {
        dateStart: '',
        dateEnd: '',
        transactions: [],
        totalSum: 0,
        loading: false,
        errorMessage: '',

        init() {
            const startInput = document.getElementById('dateStart');
            const endInput = document.getElementById('dateEnd');
            this.dateStart = startInput ? startInput.value : '';
            this.dateEnd = endInput ? endInput.value : '';
            this.loadTransactions();
        },

        async loadTransactions() {
            this.loading = true;
            this.errorMessage = '';

            const params = new URLSearchParams();
            if (this.dateStart) {
                params.append('date_start', this.dateStart);
            }
            if (this.dateEnd) {
                params.append('date_end', this.dateEnd);
            }

            try {
                const endpoint = 'api_folder/transactions.php';
                const response = await fetch(params.toString() ? `${endpoint}?${params.toString()}` : endpoint);
                const data = await response.json();

                if (data.success) {
                    this.transactions = data.data || [];
                    this.totalSum = data.total_sum || 0;
                } else {
                    this.transactions = [];
                    this.totalSum = 0;
                    this.errorMessage = 'Error: ' + (data.message || 'Failed to load transactions');
                }
            } catch (error) {
                console.error('Error:', error);
                this.transactions = [];
                this.totalSum = 0;
                this.errorMessage = 'Error loading transactions. Please try again.';
            } finally {
                this.loading = false;
            }
        },

        clearFilters() {
            this.dateStart = '';
            this.dateEnd = '';
            this.loadTransactions();
        },

        formatItems(transaction) {
            try {
                const items = JSON.parse(transaction.items || '[]');
                const list = items.map(item => `${item.name} (x${item.quantity})`).join(', ');
                return list || 'N/A';
            } catch (error) {
                console.error('Failed to parse items JSON:', error);
                return 'N/A';
            }
        },

        formatCashier(transaction) {
            if (transaction.cashier_id && transaction.cashier_id !== '0' && transaction.cashier_id !== 0) {
                if (transaction.first_name && transaction.last_name) {
                    return `${transaction.first_name} ${transaction.last_name}`;
                }
                return transaction.cashier_username || 'N/A';
            }
            return 'Customer Order';
        },

        formatDate(dateStr) {
            const date = new Date(dateStr);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });
        },

        formatCurrency(amount) {
            return '₱' + (parseFloat(amount) || 0).toFixed(2);
        },

        async printPdf() {
            if (!this.transactions || this.transactions.length === 0) {
                alert('No transactions to print. Please load transactions first.');
                return;
            }

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF('l', 'mm', 'a4');

            doc.setFontSize(18);
            doc.text('Transaction Reports - Ichiban Bowl Ordering System', 14, 15);

            doc.setFontSize(10);
            doc.text(`Date Range: ${this.buildDateRangeText()}`, 14, 22);
            doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 27);

            const tableData = this.transactions.map(transaction => [
                '#' + transaction.transaction_id,
                this.formatDate(transaction.date_added),
                this.formatItems(transaction),
                this.formatCashier(transaction),
                'PHP ' + (parseFloat(transaction.total_amount) || 0).toFixed(2),
            ]);

            const totalAmount = parseFloat(this.totalSum) || 0;
            const formattedTotal = 'PHP ' + totalAmount.toFixed(2);

            const pageWidth = 297 - 28;
            const columnWidths = [
                pageWidth * 0.12,
                pageWidth * 0.20,
                pageWidth * 0.35,
                pageWidth * 0.18,
                pageWidth * 0.15,
            ];

            doc.autoTable({
                startY: 32,
                head: [['Transaction ID', 'Date & Time', 'Items', 'Cashier/Admin', 'Total Amount']],
                body: tableData,
                theme: 'striped',
                headStyles: {
                    fillColor: [220, 38, 38],
                    textColor: 255,
                    fontStyle: 'bold',
                    halign: 'center',
                },
                bodyStyles: {
                    halign: 'left',
                },
                styles: {
                    fontSize: 8,
                    cellPadding: 3,
                    overflow: 'linebreak',
                    cellWidth: 'wrap',
                },
                columnStyles: {
                    0: { cellWidth: columnWidths[0], halign: 'left' },
                    1: { cellWidth: columnWidths[1], halign: 'left' },
                    2: { cellWidth: columnWidths[2], halign: 'left' },
                    3: { cellWidth: columnWidths[3], halign: 'left' },
                    4: { cellWidth: columnWidths[4], halign: 'right', fontStyle: 'bold' },
                },
                footStyles: {
                    fillColor: [245, 245, 245],
                    textColor: 0,
                    fontStyle: 'bold',
                },
                foot: [['', '', '', 'TOTAL SUM:', formattedTotal]],
                didDrawPage: function () {
                    doc.setFontSize(10);
                    doc.text(
                        'Page ' + doc.internal.getNumberOfPages(),
                        doc.internal.pageSize.width - 20,
                        doc.internal.pageSize.height - 10
                    );
                },
            });

            const fileName = 'Transaction_Report_' + new Date().toISOString().split('T')[0] + '.pdf';
            doc.save(fileName);
        },

        buildDateRangeText() {
            if (this.dateStart && this.dateEnd) {
                return `From ${this.formatDateForPdf(this.dateStart)} to ${this.formatDateForPdf(this.dateEnd)}`;
            }
            if (this.dateStart) {
                return `From ${this.formatDateForPdf(this.dateStart)}`;
            }
            if (this.dateEnd) {
                return `Until ${this.formatDateForPdf(this.dateEnd)}`;
            }
            return 'All Transactions';
        },

        formatDateForPdf(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            });
        },
    };
}