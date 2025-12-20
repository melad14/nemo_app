export class ApiFeatures {
  constructor(mongooseQuery, queryString) {
    this.mongooseQuery = mongooseQuery;
    this.queryString = queryString;
  }

  pagination() {
    let page = parseInt(this.queryString.page) || 1;
    if (page <= 0) page = 1;

    const limit = Math.min(parseInt(this.queryString.limit) || 10, 100);
    const skip = (page - 1) * limit;

    this.page = page;
    this.limit = limit;

    this.mongooseQuery.skip(skip).limit(limit);
    return this;
  }

  filter() {
    const allowedFilters = ['category', 'type'];
    const filter = {};

    allowedFilters.forEach(key => {
      if (this.queryString[key]) {
        filter[key] = this.queryString[key];
      }
    });

    if (this.queryString.minPrice || this.queryString.maxPrice) {
      filter.price = {};
      if (this.queryString.minPrice)
        filter.price.$gte = Number(this.queryString.minPrice);
      if (this.queryString.maxPrice)
        filter.price.$lte = Number(this.queryString.maxPrice);
    }

    this.mongooseQuery.find(filter);
    return this;
  }

  sorting() {
    if (this.queryString.sort) {
      const order = this.queryString.order === 'desc' ? -1 : 1;
      this.mongooseQuery.sort({ [this.queryString.sort]: order });
    }
    return this;
  }

  search() {
    if (this.queryString.search) {
      this.mongooseQuery.find({
        $or: [
          { name: { $regex: this.queryString.search, $options: 'i' } },
          { description: { $regex: this.queryString.search, $options: 'i' } }
        ]
      });
    }
    return this;
  }

  fields() {
    if (this.queryString.fields) {
      this.mongooseQuery.select(
        this.queryString.fields.split(',').join(' ')
      );
    }
    return this;
  }
}
