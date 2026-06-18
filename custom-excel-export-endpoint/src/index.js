import ExcelJS from 'exceljs';

export default {
  id: 'excel-export',

  handler: (router, { services, getSchema }) => {
    const { ItemsService, FieldsService } = services;

    router.post('/:collection', async (req, res, next) => {
      try {
        const { collection } = req.params;
        const schema = await getSchema();

        const fieldsService = new FieldsService({
          schema,
          accountability: req.accountability,
        });

        const fields = await fieldsService.readAll(collection);

        const columns = fields
          .filter((field) => field.meta?.hidden !== true)
          .filter((field) => !field.meta?.special?.includes('alias'))
          .map((field) => field.field);

        const itemsService = new ItemsService(collection, {
          schema,
          accountability: req.accountability,
        });

        const query = req.body?.query ?? {};

        const data = await itemsService.readByQuery({
          ...query,
          fields: query.fields?.length ? query.fields : columns,
          limit: -1,
        });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(collection);

        worksheet.columns = columns.map((field) => ({
          header: field,
          key: field,
          width: 24,
        }));

        for (const item of data) {
          const row = {};

          for (const field of columns) {
            const value = item[field];

            row[field] =
              value === null || value === undefined
                ? ''
                : typeof value === 'object'
                  ? JSON.stringify(value)
                  : value;
          }

          worksheet.addRow(row);
        }

        worksheet.getRow(1).font = { bold: true };

        res.setHeader(
          'Content-Type',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${collection}.xlsx"`
        );

        await workbook.xlsx.write(res);
        res.end();
      } catch (error) {
        next(error);
      }
    });
  },
};